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
  import { AnovaService } from '../../../core/services/anova.service';
  import { 
    AnovaResultado, 
    GrupoAnova, 
    TestePostHoc,
    AnovaDoisFatoresResultado,
    AnovaUmFatorInput,
    AnovaDoisFatoresInput
  } from '../../../core/interfaces/anova.interface';
  import { Chart, registerables } from 'chart.js';
  
  Chart.register(...registerables);
  
  @Component({
    selector: 'app-anova',
    standalone: true,
    imports: [CommonModule, FormsModule],
    templateUrl: './anova.component.html'
  })
  export class AnovaComponent implements OnInit, AfterViewInit {
    private anovaService = inject(AnovaService);
    
    @ViewChild('boxplotChart') boxplotChart!: ElementRef<HTMLCanvasElement>;
    @ViewChild('mediasChart') mediasChart!: ElementRef<HTMLCanvasElement>;
    
    private chartBoxplot: Chart | null = null;
    private chartMedias: Chart | null = null;
    
    // Controles principais
    tipoAnova = signal<'umFator' | 'doisFatores' | 'medidasRepetidas'>('umFator');
    nivelConfianca = signal<number>(0.95);
    
    // ANOVA de um fator
    grupos = signal<Array<{
      nome: string;
      valoresInput: string;
      valores: number[];
      media: number;
    }>>([
      { nome: 'Grupo A', valoresInput: '10, 12, 15, 18, 20', valores: [], media: 0 },
      { nome: 'Grupo B', valoresInput: '8, 11, 14, 17, 19', valores: [], media: 0 },
      { nome: 'Grupo C', valoresInput: '9, 13, 16, 19, 22', valores: [], media: 0 }
    ]);
    
    testePostHoc = signal<TestePostHoc | ''>('');
    grupoControle = signal<string>('');
    
    // ANOVA de dois fatores - CORRIGIDO: adicionadas anotações de tipo explícitas
    fatorA: {
      nome: ReturnType<typeof signal<string>>;
      niveisInput: ReturnType<typeof signal<string>>;
      niveis: ReturnType<typeof computed<string[]>>;
    } = {
      nome: signal('Tratamento'),
      niveisInput: signal('Controle, Baixo, Alto'),
      niveis: computed((): string[] => {
        return this.fatorA.niveisInput()
          .split(',')
          .map((s: string) => s.trim())
          .filter((s: string) => s.length > 0);
      })
    };
    
    fatorB: {
      nome: ReturnType<typeof signal<string>>;
      niveisInput: ReturnType<typeof signal<string>>;
      niveis: ReturnType<typeof computed<string[]>>;
    } = {
      nome: signal('Gênero'),
      niveisInput: signal('Masculino, Feminino'),
      niveis: computed((): string[] => {
        return this.fatorB.niveisInput()
          .split(',')
          .map((s: string) => s.trim())
          .filter((s: string) => s.length > 0);
      })
    };
    
    incluirInteracao = signal<boolean>(true);
    
    dadosDoisFatores = signal<Array<{
      fatorA: string;
      fatorB: string;
      replicacao: number;
      valor: number;
    }>>([]);
    
    // Estado
    resultado = signal<AnovaResultado | AnovaDoisFatoresResultado | null>(null);
    isLoading = signal<boolean>(false);
    error = signal<string | null>(null);
    
    constructor() {
      effect(() => {
        if (this.resultado()) {
          setTimeout(() => {
            this.atualizarGraficos();
          }, 100);
        }
      });
      
      // Inicializar dados de exemplo para dois fatores
      this.inicializarDadosDoisFatores();
    }
    
    ngOnInit() {
      this.atualizarTodosGrupos();
    }
    
    ngAfterViewInit() {
      if (this.resultado()) {
        this.atualizarGraficos();
      }
    }
    
    private inicializarDadosDoisFatores(): void {
      const dados: Array<{
        fatorA: string;
        fatorB: string;
        replicacao: number;
        valor: number;
      }> = [];
      const tratamentos = ['Controle', 'Baixo', 'Alto'];
      const generos = ['Masculino', 'Feminino'];
      
      for (let i = 0; i < 3; i++) {
        for (const gen of generos) {
          for (const trat of tratamentos) {
            dados.push({
              fatorA: trat,
              fatorB: gen,
              replicacao: i + 1,
              valor: Math.round(50 + Math.random() * 30)
            });
          }
        }
      }
      
      this.dadosDoisFatores.set(dados);
    }
    
    resetForm(): void {
      this.resultado.set(null);
      this.error.set(null);
    }
    
    adicionarGrupo(): void {
      this.grupos.update(g => [
        ...g,
        { nome: `Grupo ${String.fromCharCode(65 + g.length)}`, valoresInput: '', valores: [], media: 0 }
      ]);
    }
    
    removerGrupo(index: number): void {
      this.grupos.update(g => g.filter((_, i) => i !== index));
    }
    
    atualizarGrupo(index: number): void {
      this.grupos.update(g => {
        const grupo = g[index];
        const valores = grupo.valoresInput
          .split(',')
          .map((v: string) => parseFloat(v.trim()))
          .filter((v: number) => !isNaN(v));
        
        const media = valores.length > 0 
          ? valores.reduce((a: number, b: number) => a + b, 0) / valores.length 
          : 0;
        
        g[index] = { ...grupo, valores, media };
        return [...g];
      });
    }
    
    atualizarTodosGrupos(): void {
      for (let i = 0; i < this.grupos().length; i++) {
        this.atualizarGrupo(i);
      }
    }
    
    atualizarFatores(): void {
      // Reconstruir dados quando os níveis mudam
      this.inicializarDadosDoisFatores();
    }
    
    adicionarLinhaDoisFatores(): void {
      this.dadosDoisFatores.update(d => [
        ...d,
        {
          fatorA: this.fatorA.niveis()[0] || '',
          fatorB: this.fatorB.niveis()[0] || '',
          replicacao: 1,
          valor: 0
        }
      ]);
    }
    
    removerLinhaDoisFatores(index: number): void {
      this.dadosDoisFatores.update(d => d.filter((_, i) => i !== index));
    }
    
    podeCalcular(): boolean {
      if (this.tipoAnova() === 'umFator') {
        // Verificar se todos os grupos têm pelo menos 2 valores
        return this.grupos().every(g => g.valores.length >= 2) && this.grupos().length >= 2;
      } else if (this.tipoAnova() === 'doisFatores') {
        return this.dadosDoisFatores().length >= 
               (this.fatorA.niveis().length * this.fatorB.niveis().length);
      }
      return false;
    }
    
    async calcular(): Promise<void> {
      try {
        this.isLoading.set(true);
        this.error.set(null);
        
        if (this.tipoAnova() === 'umFator') {
          this.atualizarTodosGrupos();
          
          const gruposProcessados: GrupoAnova[] = this.grupos().map(g => ({
            nome: g.nome,
            valores: g.valores,
            tamanho: g.valores.length,
            media: g.media,
            variancia: 0,
            desvio: 0
          }));
          
          const resultado = this.anovaService.calcularAnovaUmFator({
            grupos: gruposProcessados,
            nivelConfianca: this.nivelConfianca(),
            testePostHoc: this.testePostHoc() || undefined,
            grupoControle: this.grupoControle() || undefined
          });
          
          this.resultado.set(resultado);
          
        } else if (this.tipoAnova() === 'doisFatores') {
          const dados = this.dadosDoisFatores().map(d => ({
            ...d,
            valor: Number(d.valor)
          }));
          
          const resultado = this.anovaService.calcularAnovaDoisFatores({
            fatorA: {
              nome: this.fatorA.nome(),
              niveis: this.fatorA.niveis()
            },
            fatorB: {
              nome: this.fatorB.nome(),
              niveis: this.fatorB.niveis()
            },
            dados,
            nivelConfianca: this.nivelConfianca(),
            interacao: this.incluirInteracao()
          });
          
          this.resultado.set(resultado);
        }
        
      } catch (err: any) {
        this.error.set(err.message || 'Erro ao calcular ANOVA');
      } finally {
        this.isLoading.set(false);
      }
    }
    
    isResultadoUmFator(): boolean {
      return this.resultado()?.tipo === 'umFator';
    }
    
    isResultadoDoisFatores(): boolean {
      return this.resultado()?.tipo === 'doisFatores';
    }
    
    resultadoUmFator(): AnovaResultado | null {
      const resultado = this.resultado();
      if (!resultado || resultado.tipo !== 'umFator') return null;
      return resultado as AnovaResultado;
    }

    resultadoDoisFatores(): AnovaDoisFatoresResultado | null {
      return this.isResultadoDoisFatores() ? this.resultado() as AnovaDoisFatoresResultado : null;
    }
    
    private atualizarGraficos(): void {
      if (!this.resultado() || !this.boxplotChart || !this.mediasChart) return;
      
      const grupos = this.resultado()?.grupos || [];
      if (grupos.length === 0) return;
      
      // Destruir charts anteriores
      if (this.chartBoxplot) this.chartBoxplot.destroy();
      if (this.chartMedias) this.chartMedias.destroy();
      
      // Boxplot
      const boxplotData = this.resultado()?.graficos.boxplot || [];
      
      this.chartBoxplot = new Chart(this.boxplotChart.nativeElement, {
        type: 'bar',
        data: {
          labels: grupos.map(g => g.nome),
          datasets: [
            {
              label: 'Média',
              data: grupos.map(g => g.media),
              backgroundColor: 'rgba(59, 130, 246, 0.5)',
              borderColor: 'rgb(59, 130, 246)',
              borderWidth: 2
            }
          ]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: {
            legend: { labels: { color: '#fff' } }
          },
          scales: {
            y: { ticks: { color: '#fff' }, grid: { color: 'rgba(255,255,255,0.1)' } },
            x: { ticks: { color: '#fff' }, grid: { color: 'rgba(255,255,255,0.1)' } }
          }
        }
      });
      
      // Gráfico de médias com IC
      const mediosData = this.resultado()?.graficos.medios || [];
      
      this.chartMedias = new Chart(this.mediasChart.nativeElement, {
        type: 'line',
        data: {
          labels: grupos.map(g => g.nome),
          datasets: [
            {
              label: 'Média',
              data: grupos.map(g => g.media),
              borderColor: 'rgb(59, 130, 246)',
              backgroundColor: 'rgba(59, 130, 246, 0.1)',
              borderWidth: 2,
              tension: 0.4
            }
          ]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: {
            legend: { labels: { color: '#fff' } }
          },
          scales: {
            y: { ticks: { color: '#fff' }, grid: { color: 'rgba(255,255,255,0.1)' } },
            x: { ticks: { color: '#fff' }, grid: { color: 'rgba(255,255,255,0.1)' } }
          }
        }
      });
    }
    
    formatarNumero(valor: number | undefined): string {
      if (valor === undefined || valor === null || isNaN(valor)) return '-';
      return valor.toFixed(4).replace('.', ',');
    }
    
    formatarPValor(valor: number | undefined): string {
      if (valor === undefined || valor === null || isNaN(valor)) return '-';
      if (valor < 0.001) return '< 0,001';
      if (valor < 0.01) return '< 0,01';
      if (valor < 0.05) return '< 0,05';
      return valor.toFixed(4).replace('.', ',');
    }
  }
