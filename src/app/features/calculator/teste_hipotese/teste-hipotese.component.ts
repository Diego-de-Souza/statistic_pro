import { 
    Component, 
    signal, 
    computed, 
    inject, 
    OnInit 
  } from '@angular/core';
  import { CommonModule } from '@angular/common';
  import { FormsModule } from '@angular/forms';
  import { TesteHipoteseService } from '../../../core/services/teste-hipotese.service';
  import { TesteHipoteseResultado, TesteTipo } from '../../../core/interfaces/teste-hipotese.interface';
  
  @Component({
    selector: 'app-teste-hipotese',
    standalone: true,
    imports: [CommonModule, FormsModule],
    templateUrl: './teste-hipotese.component.html'
  })
  export class TesteHipoteseComponent implements OnInit {
    private testeService = inject(TesteHipoteseService);
    
    // Controles do formulário
    categoriaTeste = signal<'parametrico' | 'naoParametrico' | 'proporcao' | 'categórico'>('parametrico');
    tipoTeste = signal<TesteTipo>('tTesteUmaAmostra');
    direcao = signal<'bilateral' | 'unilateralDireita' | 'unilateralEsquerda'>('bilateral');
    nivelConfianca = signal<0.90 | 0.95 | 0.99>(0.95);
    
    // Inputs para os testes
    inputAmostra1 = signal('');
    inputAmostra2 = signal('');
    inputGrupos = signal('');
    inputTabela = signal('');
    
    valorReferencia = signal<number>(0);
    sucessos1 = signal<number | undefined>(undefined);
    sucessos2 = signal<number | undefined>(undefined);
    n1 = signal<number | undefined>(undefined);
    n2 = signal<number | undefined>(undefined);
    
    // Estado
    resultado = signal<TesteHipoteseResultado | null>(null);
    isLoading = signal(false);
    error = signal<string | null>(null);
    
    // Tipos disponíveis por categoria
    tiposDisponiveis = computed(() => {
      const cat = this.categoriaTeste();
      
      const map: Record<string, Array<{ value: TesteTipo; label: string; descricao: string }>> = {
        parametrico: [
          { value: 'zTesteUmaAmostra', label: 'Teste Z para uma amostra', descricao: 'Compara a média com um valor de referência (conhecendo a variância populacional)' },
          { value: 'tTesteUmaAmostra', label: 'Teste t para uma amostra', descricao: 'Compara a média com um valor de referência' },
          { value: 'tTesteDuasAmostras', label: 'Teste t para duas amostras', descricao: 'Compara as médias de duas amostras independentes' },
          { value: 'tTestePareado', label: 'Teste t pareado', descricao: 'Compara as médias de duas amostras pareadas (medidas repetidas)' },
          { value: 'anova', label: 'ANOVA de um fator', descricao: 'Compara as médias de três ou mais grupos' }
        ],
        naoParametrico: [
          { value: 'mannWhitney', label: 'Mann-Whitney', descricao: 'Compara as distribuições de duas amostras independentes' },
          { value: 'wilcoxon', label: 'Wilcoxon', descricao: 'Compara as medianas de duas amostras pareadas' },
          { value: 'kruskalWallis', label: 'Kruskal-Wallis', descricao: 'Compara as distribuições de três ou mais grupos' }
        ],
        proporcao: [
          { value: 'proporcaoUmaAmostra', label: 'Teste de proporção (uma amostra)', descricao: 'Compara a proporção observada com um valor de referência' },
          { value: 'proporcaoDuasAmostras', label: 'Teste de proporção (duas amostras)', descricao: 'Compara as proporções de duas amostras independentes' }
        ],
        categórico: [
          { value: 'quiQuadrado', label: 'Qui-quadrado de independência', descricao: 'Avalia a associação entre duas variáveis categóricas' }
        ]
      };
      
      return map[cat] || [];
    });
    
    // Descrição do teste selecionado
    testeSelecionadoDescricao = computed(() => {
      return this.tiposDisponiveis().find(t => t.value === this.tipoTeste())?.descricao || '';
    });
    
    // Tabela calculada para qui-quadrado
    tabelaCalculada = computed(() => {
      if (this.tipoTeste() !== 'quiQuadrado' || !this.inputTabela()) return [];
      
      try {
        const linhas = this.inputTabela().split(';');
        return linhas.map(l => l.split(',').map(v => parseFloat(v.trim()))).filter(l => l.length > 0);
      } catch {
        return [];
      }
    });
    
    ngOnInit() {
      // Exemplo inicial
      this.inputAmostra1.set('10, 12, 15, 18, 20, 22, 25, 28, 30, 32');
      this.valorReferencia.set(20);
    }
    
    atualizarTiposDisponiveis() {
      // Seleciona o primeiro teste da categoria
      const tipos = this.tiposDisponiveis();
      if (tipos.length > 0) {
        this.tipoTeste.set(tipos[0].value);
      }
      this.resetForm();
    }
    
    resetForm() {
      this.resultado.set(null);
      this.error.set(null);
    }
    
    podeCalcular(): boolean {
      switch (this.tipoTeste()) {
        case 'zTesteUmaAmostra':
        case 'tTesteUmaAmostra':
          return this.processarAmostra1().length > 0;
          
        case 'tTesteDuasAmostras':
        case 'tTestePareado':
        case 'mannWhitney':
        case 'wilcoxon':
          return this.processarAmostra1().length > 0 && this.processarAmostra2().length > 0;
          
        case 'proporcaoUmaAmostra':
          return (this.processarAmostra1().length > 0 || (this.sucessos1() !== undefined && this.n1() !== undefined));
          
        case 'proporcaoDuasAmostras':
          return (this.sucessos1() !== undefined && this.n1() !== undefined && 
                  this.sucessos2() !== undefined && this.n2() !== undefined);
          
        case 'anova':
        case 'kruskalWallis':
          return this.processarGrupos().length > 0;
          
        case 'quiQuadrado':
          return this.tabelaCalculada().length > 0;
          
        default:
          return false;
      }
    }
    
    processarAmostra1(): number[] {
      return this.inputAmostra1()
        .split(',')
        .map(v => parseFloat(v.trim()))
        .filter(v => !isNaN(v));
    }
    
    processarAmostra2(): number[] {
      return this.inputAmostra2()
        .split(',')
        .map(v => parseFloat(v.trim()))
        .filter(v => !isNaN(v));
    }
    
    processarGrupos(): number[][] {
      return this.inputGrupos()
        .split('\n')
        .map(linha => linha.trim())
        .filter(linha => linha.length > 0)
        .map(linha => linha.split(',').map(v => parseFloat(v.trim())).filter(v => !isNaN(v)))
        .filter(grupo => grupo.length > 0);
    }
    
    async calcular() {
      try {
        this.isLoading.set(true);
        this.error.set(null);
        
        const tipo = this.tipoTeste();
        const baseInput: any = {
          tipo,
          nivelConfianca: this.nivelConfianca(),
          hipoteseAlternativa: this.direcao()
        };
        
        // Configurar input baseado no tipo
        switch (tipo) {
          case 'zTesteUmaAmostra':
          case 'tTesteUmaAmostra':
            baseInput.amostra1 = this.processarAmostra1();
            baseInput.valorReferencia = this.valorReferencia();
            break;
            
          case 'tTesteDuasAmostras':
          case 'tTestePareado':
          case 'mannWhitney':
          case 'wilcoxon':
            baseInput.amostra1 = this.processarAmostra1();
            baseInput.amostra2 = this.processarAmostra2();
            break;
            
          case 'proporcaoUmaAmostra':
            if (this.processarAmostra1().length > 0) {
              const amostra = this.processarAmostra1();
              baseInput.sucessos1 = amostra.filter(v => v === 1).length;
              baseInput.n1 = amostra.length;
            } else {
              baseInput.sucessos1 = this.sucessos1();
              baseInput.n1 = this.n1();
            }
            baseInput.valorReferencia = this.valorReferencia() / 100; // Converter percentual para proporção
            break;
            
          case 'proporcaoDuasAmostras':
            baseInput.sucessos1 = this.sucessos1();
            baseInput.n1 = this.n1();
            baseInput.sucessos2 = this.sucessos2();
            baseInput.n2 = this.n2();
            break;
            
          case 'anova':
          case 'kruskalWallis':
            baseInput.grupos = this.processarGrupos();
            break;
            
          case 'quiQuadrado':
            baseInput.tabelaContingencia = this.tabelaCalculada();
            break;
        }
        
        const resultado = this.testeService.executarTeste(baseInput);
        this.resultado.set(resultado);
        
      } catch (err: any) {
        this.error.set(err.message || 'Erro ao executar teste');
      } finally {
        this.isLoading.set(false);
      }
    }
    
    formatarNumero(valor: number | undefined): string {
      if (valor === undefined || valor === null) return '-';
      return valor.toFixed(4).replace('.', ',');
    }
    
    formatarPValor(valor: number | undefined): string {
      if (valor === undefined || valor === null) return '-';
      if (valor < 0.001) return '< 0,001';
      if (valor < 0.01) return '< 0,01';
      if (valor < 0.05) return '< 0,05';
      return valor.toFixed(4).replace('.', ',');
    }
  }