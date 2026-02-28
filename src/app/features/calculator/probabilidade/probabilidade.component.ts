import { 
    Component, 
    signal, 
    computed, 
    inject, 
    OnInit,
    AfterViewInit,
    ViewChild,
    ElementRef,
    effect 
  } from '@angular/core';
  import { CommonModule } from '@angular/common';
  import { FormsModule } from '@angular/forms';
  import { ProbabilidadeService } from '../../../core/services/probabilidade.service';
  import { DistribuicaoTipo, ProbabilidadeResultado } from '../../../core/interfaces/probabilidade.interface';
  import { Chart, registerables } from 'chart.js';
  
  Chart.register(...registerables);
  
  @Component({
    selector: 'app-probabilidade',
    standalone: true,
    imports: [CommonModule, FormsModule],
    templateUrl: './probabilidade.component.html'
  })
  export class ProbabilidadeComponent implements OnInit, AfterViewInit {
    private probabilidadeService = inject(ProbabilidadeService);
    
    @ViewChild('probabilidadeChart') chartCanvas!: ElementRef<HTMLCanvasElement>;
    private chart: Chart | null = null;
    
    // Controles principais
    distribuicao = signal<DistribuicaoTipo>('normal');
    tipoCalculo = signal<'pontual' | 'acumulada' | 'intervalo' | 'inversa'>('pontual');
    cauda = signal<'bilateral' | 'unilateralDireita' | 'unilateralEsquerda'>('bilateral');
    
    // Parâmetros para as distribuições
    n = signal<number>(10);
    p = signal<number>(0.5);
    lambda = signal<number>(5);
    media = signal<number>(0);
    desvio = signal<number>(1);
    gl = signal<number>(10);
    glChi = signal<number>(5);
    gl1 = signal<number>(5);
    gl2 = signal<number>(10);
    taxa = signal<number>(1);
    min = signal<number>(0);
    max = signal<number>(1);
    pGeo = signal<number>(0.3);
    N = signal<number>(50);
    K = signal<number>(10);
    nHiper = signal<number>(5);
    
    // Valores para cálculo
    x = signal<number | undefined>(undefined);
    xMin = signal<number | undefined>(undefined);
    xMax = signal<number | undefined>(undefined);
    probabilidade = signal<number | undefined>(0.95);
    
    // Estado
    resultado = signal<ProbabilidadeResultado | null>(null);
    isLoading = signal(false);
    error = signal<string | null>(null);
    
    constructor() {
      effect(() => {
        if (this.resultado()) {
          setTimeout(() => this.atualizarGrafico(), 100);
        }
      });
    }
    
    ngOnInit() {
      // Exemplos iniciais
      this.distribuicao.set('normal');
      this.tipoCalculo.set('acumulada');
      this.media.set(0);
      this.desvio.set(1);
      this.x.set(1.96);
    }
    
    ngAfterViewInit() {
      if (this.resultado()) {
        this.atualizarGrafico();
      }
    }
    
    descricaoDistribuicao = computed(() => {
      const map: Record<DistribuicaoTipo, string> = {
        binomial: 'Binomial: número de sucessos em n tentativas independentes',
        poisson: 'Poisson: número de eventos em um intervalo fixo',
        normal: 'Normal (Gaussiana): a mais importante distribuição contínua',
        normalPadrao: 'Normal Padrão: média 0, desvio 1',
        tStudent: 't de Student: usada em testes com amostras pequenas',
        quiQuadrado: 'Qui-quadrado: usada em testes de independência',
        fSnedecor: 'F de Snedecor: usada em ANOVA',
        exponencial: 'Exponencial: tempo entre eventos',
        uniforme: 'Uniforme: todos os valores igualmente prováveis',
        geometrica: 'Geométrica: número de tentativas até o primeiro sucesso',
        hipergeometrica: 'Hipergeométrica: amostragem sem reposição'
      };
      return map[this.distribuicao()] || '';
    });
    
    isDistribuicaoDiscreta = computed(() => {
      const discretas: DistribuicaoTipo[] = ['binomial', 'poisson', 'geometrica', 'hipergeometrica'];
      return discretas.includes(this.distribuicao());
    });
    
    tabelaProbabilidades = computed(() => {
      const res = this.resultado();
      if (!res || !res.dadosGrafico) return [];
      
      const { x, y } = res.dadosGrafico;
      let acumulada = 0;
      const tabela = [];
      
      for (let i = 0; i < x.length; i++) {
        acumulada += y[i];
        tabela.push({
          x: x[i],
          probabilidade: y[i],
          acumulada: acumulada
        });
      }
      
      return tabela;
    });
    
    resetForm() {
      this.resultado.set(null);
      this.error.set(null);
    }
    
    podeCalcular(): boolean {
      // Verificar parâmetros obrigatórios baseado na distribuição
      switch (this.distribuicao()) {
        case 'binomial':
          return this.n() > 0 && this.p() >= 0 && this.p() <= 1;
        case 'poisson':
          return this.lambda() > 0;
        case 'normal':
          return this.desvio() > 0;
        case 'normalPadrao':
          return true;
        case 'tStudent':
          return this.gl() > 0;
        case 'quiQuadrado':
          return this.glChi() > 0;
        case 'fSnedecor':
          return this.gl1() > 0 && this.gl2() > 0;
        case 'exponencial':
          return this.taxa() > 0;
        case 'uniforme':
          return this.min() < this.max();
        case 'geometrica':
          return this.pGeo() > 0 && this.pGeo() <= 1;
        case 'hipergeometrica':
          return this.N() > 0 && this.K() >= 0 && this.K() <= this.N() && this.nHiper() > 0 && this.nHiper() <= this.N();
        default:
          return false;
      }
    }
    
    async calcular() {
      try {
        this.isLoading.set(true);
        this.error.set(null);
        
        const input: any = {
          distribuicao: this.distribuicao(),
          tipoCalculo: this.tipoCalculo(),
          cauda: this.cauda(),
          parametros: this.getParametros()
        };
        
        // Adicionar valores de acordo com o tipo de cálculo
        switch (this.tipoCalculo()) {
          case 'pontual':
          case 'acumulada':
            if (this.x() !== undefined) input.x = this.x();
            break;
          case 'intervalo':
            if (this.xMin() !== undefined && this.xMax() !== undefined) {
              input.xMin = this.xMin();
              input.xMax = this.xMax();
            }
            break;
          case 'inversa':
            if (this.probabilidade() !== undefined) input.probabilidade = this.probabilidade();
            break;
        }
        
        const resultado = this.probabilidadeService.calcularProbabilidade(input);
        this.resultado.set(resultado);
        
      } catch (err: any) {
        this.error.set(err.message || 'Erro ao calcular probabilidade');
      } finally {
        this.isLoading.set(false);
      }
    }
    
    private getParametros(): Record<string, number> {
      switch (this.distribuicao()) {
        case 'binomial':
          return { n: this.n(), p: this.p() };
        case 'poisson':
          return { lambda: this.lambda() };
        case 'normal':
          return { media: this.media(), desvio: this.desvio() };
        case 'normalPadrao':
          return { media: 0, desvio: 1 };
        case 'tStudent':
          return { gl: this.gl() };
        case 'quiQuadrado':
          return { glChi: this.glChi() };
        case 'fSnedecor':
          return { gl1: this.gl1(), gl2: this.gl2() };
        case 'exponencial':
          return { taxa: this.taxa() };
        case 'uniforme':
          return { min: this.min(), max: this.max() };
        case 'geometrica':
          return { pGeo: this.pGeo() };
        case 'hipergeometrica':
          return { N: this.N(), K: this.K(), nHiper: this.nHiper() };
        default:
          return {};
      }
    }
    
    private atualizarGrafico() {
      if (!this.chartCanvas || !this.resultado()) return;
      
      const resultado = this.resultado()!;
      
      if (this.chart) {
        this.chart.destroy();
      }
      
      const isDiscreta = this.isDistribuicaoDiscreta();
      
      this.chart = new Chart(this.chartCanvas.nativeElement, {
        type: isDiscreta ? 'bar' : 'line',
        data: {
          labels: resultado.dadosGrafico.x.map(v => v.toFixed(2)),
          datasets: [{
            label: isDiscreta ? 'Probabilidade' : 'Densidade',
            data: resultado.dadosGrafico.y,
            backgroundColor: isDiscreta ? 'rgba(59, 130, 246, 0.5)' : undefined,
            borderColor: 'rgb(59, 130, 246)',
            borderWidth: 2,
            pointRadius: isDiscreta ? 0 : 2,
            fill: false,
            tension: 0.4
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: {
            legend: {
              labels: { color: '#fff' }
            }
          },
          scales: {
            y: {
              title: { display: true, text: isDiscreta ? 'P(X = x)' : 'f(x)', color: '#fff' },
              ticks: { color: '#fff' },
              grid: { color: 'rgba(255,255,255,0.1)' }
            },
            x: {
              title: { display: true, text: 'x', color: '#fff' },
              ticks: { color: '#fff' },
              grid: { color: 'rgba(255,255,255,0.1)' }
            }
          }
        }
      });
    }
    
    formatarNumero(valor: number | undefined): string {
      if (valor === undefined || valor === null || isNaN(valor)) return '-';
      return valor.toFixed(6).replace('.', ',');
    }
  }