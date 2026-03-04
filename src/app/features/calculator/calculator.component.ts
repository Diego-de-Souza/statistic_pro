import { 
  Component, 
  signal, 
  computed, 
  inject, 
  OnInit,
  AfterViewInit,
  ViewChild,
  ElementRef 
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { CalculoService } from '../../core/services/calculo.service';
import { PdfService } from '../../core/services/pdf.service';
import { GlossaryService } from '../../core/services/glossary.service';
import { Router } from '@angular/router';
import { AnimatedCardComponent } from '../../shared/components/animated-card/animated-card.component';
import { AnimateOnScrollDirective } from '../../shared/directives/animate-on-scroll.directive';
import { TipoCalcButtonComponent } from './tipo-calc-button.component';
import { Chart, registerables } from 'chart.js';
import { ResultadoCalculo } from '../../core/interfaces/estatistica.interface';
import { statistics } from '../../core/utils/statistics.utils';
import { RegressaoComponent } from './regressao/regressao.component';
import { CorrelacaoComponent } from './correlacao/correlacao.component';
import { TesteHipoteseComponent } from './teste_hipotese/teste-hipotese.component';
import { ProbabilidadeComponent } from './probabilidade/probabilidade.component';
import { AnovaComponent } from './ANOVA/anova.component';
import { DescritivaComponent } from './descritiva/descritiva.component';

Chart.register(...registerables);

// Interface para os resultados agrupados (igual ao Python)
export interface ResultadoAgrupado {
  retornos: string[];
  resultados: {
    medidasPosicao: {
      media: number;
      mediana: number;
      moda: number[] | string;
      quartis: { q1: number; q2: number; q3: number };
    };
    medidasDispersao: {
      variancia: number;
      desvioPadrao: number;
      amplitude: number;
      coeficienteVariacao: number;
    };
  };
  numClasses: number;
  amplitudeClasse: number;
  tabelaFrequencia: Array<{
    classe: string;
    fi: number;
    xm: number;
    xmFi: number;
    desvio: number;
    desvioQuadrado: number;
  }>;
}

// Tipo união para resultados
export type ResultadoExibicao = ResultadoCalculo | ResultadoAgrupado;

@Component({
  selector: 'app-calculator',
  standalone: true,
  imports: [
    CommonModule, 
    AnimatedCardComponent,
    AnimateOnScrollDirective,
    TipoCalcButtonComponent,
    DescritivaComponent,
    RegressaoComponent,
    CorrelacaoComponent,
    AnovaComponent,
    TesteHipoteseComponent,
    ProbabilidadeComponent
  ],
  templateUrl: './calculator.component.html'
})
export class CalculatorComponent implements OnInit, AfterViewInit {
  private calculoService = inject(CalculoService);
  private pdfService = inject(PdfService);
  private glossaryService = inject(GlossaryService);
  router = inject(Router);

  @ViewChild('chartCanvas') chartCanvas!: ElementRef;
  private chart: Chart | null = null;

  // Signals do serviço
  dados = this.calculoService.dados;
  tipoCalculo = this.calculoService.tipoCalculo;
  retornosSelecionados = this.calculoService.retornosSelecionados;
  resultados = this.calculoService.resultados;
  isLoading = this.calculoService.isLoading;
  error = this.calculoService.error;

  // Signals locais para os novos parâmetros (igual ao Python)
  tipoDadoEstatistico = signal<'populacional' | 'amostral'>('amostral');
  tipoAnalise = signal<'agrupada' | 'naoAgrupada'>('naoAgrupada');
  
  // Signals para análise agrupada
  metodoClasse = signal<'auto' | 'manual'>('auto');
  numeroClasses = signal<number>(5);
  amplitudeClasse = signal<number>(1);
  resultadosAgrupados = signal<ResultadoAgrupado | null>(null);
  errorLocal = signal<string | null>(null);
  isLoadingLocal = signal<boolean>(false);
  
  // Dados agrupados
  classesAgrupadas = signal<Array<{
    classe: number;
    limiteInferior: number;
    limiteSuperior: number;
    xi: string;
    fi: number;
    xm: number;
    xmFi: number;
    desvio: number;
    desvioQuadrado: number;
  }>>([]);
  
  // Tabela de frequência completa (igual ao Python)
  tabelaFrequencia = computed(() => {
    const classes = this.classesAgrupadas();
    if (classes.length === 0) return [];
    
    const total = this.totalObservacoes();
    let freqAcumulada = 0;
    
    return classes.map(c => {
      freqAcumulada += c.fi;
      return {
        classe: c.xi,
        fi: c.fi,
        xm: c.xm,
        xmFi: c.xmFi,
        desvio: c.desvio,
        desvioQuadrado: c.desvioQuadrado,
        freqRelativa: (c.fi / total) * 100,
        freqAcumulada: freqAcumulada
      };
    });
  });

  totalObservacoes = computed(() => {
    if (this.tipoAnalise() === 'naoAgrupada') {
      return this.dadosProcessados().length;
    } else {
      return this.classesAgrupadas().reduce((sum, c) => sum + c.fi, 0);
    }
  });

  // Computed que combina resultados
  resultadosExibicao = computed<ResultadoExibicao | null>(() => {
    if (this.tipoAnalise() === 'agrupada') {
      return this.resultadosAgrupados();
    }
    return this.resultados();
  });

  // Loading combinado
  loadingAtual = computed(() => {
    if (this.tipoAnalise() === 'agrupada') {
      return this.isLoadingLocal();
    }
    return this.isLoading();
  });

  // Dados para tabela de não agrupados
  dadosTabela = computed(() => {
    if (this.tipoAnalise() === 'naoAgrupada') {
      const dados = this.dadosProcessados();
      if (dados.length === 0) return [];
      
      // Contar frequência de cada valor (como no Python)
      const frequenciaMap = new Map<number, number>();
      dados.forEach(valor => {
        frequenciaMap.set(valor, (frequenciaMap.get(valor) || 0) + 1);
      });
      
      const total = dados.length;
      
      // Ordenar valores
      const frequencias = Array.from(frequenciaMap.entries())
        .map(([valor, fi]) => ({ valor, fi }))
        .sort((a, b) => a.valor - b.valor);
      
      // Calcular média para desvios
      const media = statistics.mean(dados);
      
      return frequencias.map((item, index) => {
        const desvio = item.valor - media;
        const desvioQuadrado = desvio ** 2;
        
        return {
          id: index + 1,
          xi: item.valor,
          fi: item.fi,
          xiFi: item.valor * item.fi,
          desvio: desvio,
          desvioQuadrado: desvioQuadrado,
          freqRelativa: ((item.fi / total) * 100).toFixed(2) + '%'
        };
      });
    }
    return [];
  });

  dadosHistograma = computed(() => {
    if (this.tipoAnalise() === 'naoAgrupada') {
      const tabela = this.dadosTabela();
      return {
        labels: tabela.map(item => item.xi.toString()),
        frequencias: tabela.map(item => item.fi)
      };
    } else {
      const classes = this.classesAgrupadas();
      return {
        labels: classes.map(c => c.xi),
        frequencias: classes.map(c => c.fi)
      };
    }
  });

  // Signals locais
  dadosInput = signal('');
  dadosProcessados = computed(() => {
    const valores = this.dadosInput()
      .split(',')
      .map(v => parseFloat(v.trim()))
      .filter(v => !isNaN(v));
    return valores;
  });

  // Tipos de cálculo disponíveis
  tiposCalculo = [
    { value: 'descritiva', label: '📊 Descritiva' },
    { value: 'correlacao', label: '🔄 Correlação' },
    { value: 'regressao', label: '📈 Regressão' },
    { value: 'testeHipotese', label: '🎯 Teste de Hipótese' },
    { value: 'anova', label: '📋 ANOVA' },
    { value: 'probabilidade', label: '🎲 Probabilidade' }
  ];

  // Retornos disponíveis
  retornosDisponiveis = computed(() => {
    const tipo = this.tipoCalculo();
    const retornosMap: Record<string, Array<{ value: string; label: string; descricao: string }>> = {
      descritiva: [
        { value: 'medidasPosicao', label: 'Medidas de Posição', descricao: 'Média, mediana, moda, quartis' },
        { value: 'medidasDispersao', label: 'Medidas de Dispersão', descricao: 'Variância, desvio padrão, amplitude, CV' },
        { value: 'assimetriaCurtose', label: 'Assimetria e Curtose', descricao: 'Forma da distribuição' }
      ],
      correlacao: [
        { value: 'correlacaoPearson', label: 'Correlação de Pearson', descricao: 'Força da relação linear' }
      ],
      regressao: [
        { value: 'regressaoLinear', label: 'Regressão Linear', descricao: 'Modelo de regressão linear simples' }
      ]
    };
    return retornosMap[tipo] || [];
  });

  // Quick stats
  quickStats = [
    { value: '20+', label: 'Métricas Estatísticas', delay: 400 },
    { value: '10+', label: 'Testes Estatísticos', delay: 600 },
    { value: '80+', label: 'Termos no Glossario', delay: 800 }
  ];

  // Features
  features = [
    {
      icon: '📊',
      title: 'Análise Descritiva',
      subtitle: 'Medidas resumo',
      badge: 'Popular',
      description: 'Média, mediana, moda, quartis e mais',
      delay: 200
    },
    {
      icon: '🔄',
      title: 'Correlação',
      subtitle: 'Relações',
      badge: 'Avançado',
      description: 'Pearson, Spearman, correlação parcial',
      delay: 400
    },
    {
      icon: '📈',
      title: 'Regressão',
      subtitle: 'Predições',
      badge: 'Profissional',
      description: 'Linear, múltipla, logística',
      delay: 600
    },
    {
      icon: '📚',
      title: 'Glossário',
      subtitle: 'Termos e definições',
      badge: 'Completo',
      description: 'Mais de 80 termos com formulas e exemplos',
      delay: 800
    }
  ];

  ngOnInit() {
    // Exemplo inicial
    this.dadosInput.set('12, 15, 18, 22, 25, 27, 30, 33, 35, 38, 40, 42, 45, 48, 50, 52, 55, 58, 60, 62');
    this.processarDadosInput();
  }

  ngAfterViewInit() {
    this.initChart();
  }

  processarDadosInput() {
    const valores = this.dadosProcessados();
    if (valores.length > 0) {
      this.calculoService.setDados({ valores });
      if (this.tipoAnalise() === 'agrupada') {
        this.atualizarClassesAutomaticas();
      }
    }
  }

  // Métodos para seleção de tipo
  setTipoDadoEstatistico(tipo: 'populacional' | 'amostral') {
    this.tipoDadoEstatistico.set(tipo);
  }

  setTipoAnalise(tipo: 'agrupada' | 'naoAgrupada') {
    this.tipoAnalise.set(tipo);
    if (tipo === 'agrupada') {
      this.atualizarClassesAutomaticas();
    }
  }

  atualizarClassesAutomaticas() {
    const dados = this.dadosProcessados();
    if (dados.length === 0) return;
  
    const n = dados.length;
    const k = Math.ceil(Math.sqrt(n));
    
    const min = Math.min(...dados);
    const max = Math.max(...dados);
    const amplitudeTotal = max - min;
    
    // Calcular amplitude da classe
    let h = amplitudeTotal / k;
    
    // Para dados discretos, arredondar para cima
    const saoDiscretos = dados.every(d => Number.isInteger(d));
    if (saoDiscretos) {
      h = Math.ceil(h);
    } else {
      // Para dados contínuos, manter precisão mas arredondar para facilitar
      h = Math.ceil(h * 10) / 10; // 1 casa decimal
    }
  
    this.numeroClasses.set(k);
    this.amplitudeClasse.set(h);
    
    this.gerarClasses(min, k, h);
  }

  atualizarClassesManuais() {
    const dados = this.dadosProcessados();
    if (dados.length === 0) return;

    const min = Math.min(...dados);
    const k = this.numeroClasses();
    const h = this.amplitudeClasse();

    this.gerarClasses(min, k, h);
  }

  gerarClasses(min: number, k: number, h: number) {
    const dados = this.dadosProcessados();
    const classes = [];
    
    const minReal = Math.min(...dados);
    const maxReal = Math.max(...dados);
    const saoDiscretos = dados.every(d => Number.isInteger(d));
    
    // Calcular limites das classes baseado no mínimo e amplitude
    const limites = [];
    for (let i = 0; i <= k; i++) {
      limites.push(minReal + i * h);
    }
    
    // Ajustar o último limite para incluir o máximo
    limites[limites.length - 1] = Math.max(limites[limites.length - 1], maxReal);
  
    for (let i = 0; i < k; i++) {
      const limiteInferior = limites[i];
      const limiteSuperior = limites[i + 1];
      
      // Contar frequência
      let fi: number;
      
      if (i < k - 1) {
        // Classes intermediárias
        if (saoDiscretos) {
          fi = dados.filter(d => d >= limiteInferior && d <= Math.floor(limiteSuperior)).length;
        } else {
          fi = dados.filter(d => d >= limiteInferior && d < limiteSuperior).length;
        }
      } else {
        // Última classe - inclusiva
        fi = dados.filter(d => d >= limiteInferior && d <= limiteSuperior).length;
      }
      
      // Ponto médio
      const xm = (limiteInferior + limiteSuperior) / 2;
      
      // Formatar string
      let classeStr: string;
      if (saoDiscretos) {
        classeStr = `${Math.round(limiteInferior)}–${Math.round(limiteSuperior)}`;
      } else {
        classeStr = `${limiteInferior.toFixed(1)}–${limiteSuperior.toFixed(1)}`;
      }
  
      classes.push({
        classe: i + 1,
        limiteInferior,
        limiteSuperior,
        xi: classeStr,
        fi,
        xm,
        xmFi: 0,
        desvio: 0,
        desvioQuadrado: 0
      });
    }
  
    this.classesAgrupadas.set(classes);
  }
  
  private determinarCasasDecimais(dados: number[]): number {
    let maxCasas = 0;
    for (const valor of dados) {
      const str = valor.toString();
      if (str.includes('.')) {
        const casas = str.split('.')[1].length;
        maxCasas = Math.max(maxCasas, casas);
      }
    }
    return maxCasas || 1; 
  }
  
  private ajustarClasses(classes: any[], dados: number[]) {
    const somaFi = classes.reduce((acc, c) => acc + c.fi, 0);
    if (somaFi !== dados.length) {
      console.warn(`Ajustando classes: soma fi (${somaFi}) ≠ total dados (${dados.length})`);
      
      const ultimaClasse = classes[classes.length - 1];
      const diferenca = dados.length - somaFi;
      
      if (diferenca > 0) {
        ultimaClasse.fi += diferenca;
        
        const maxReal = Math.max(...dados);
        if (ultimaClasse.limiteSuperior < maxReal) {
          ultimaClasse.limiteSuperior = maxReal;
          
          const saoDecimais = dados.some(d => !Number.isInteger(d));
          if (saoDecimais) {
            const casas = this.determinarCasasDecimais(dados);
            ultimaClasse.xi = `${ultimaClasse.limiteInferior.toFixed(casas)}–${maxReal.toFixed(casas)}`;
          } else {
            ultimaClasse.xi = `${ultimaClasse.limiteInferior}–${maxReal}`;
          }
          
          ultimaClasse.xm = (ultimaClasse.limiteInferior + ultimaClasse.limiteSuperior) / 2;
        }
      }
    }
  }

  calcularEstatisticasAgrupadas() {
    const classes = this.classesAgrupadas();
    const total = this.totalObservacoes();
    
    if (classes.length === 0 || total === 0) return null;

    let somaFi = 0;
    let somaXmFi = 0;
    
    classes.forEach(c => {
      const xmFi = c.xm * c.fi;
      c.xmFi = xmFi;
      somaFi += c.fi;
      somaXmFi += xmFi;
    });

    const media = somaXmFi / somaFi;

    let somaQuadrados = 0;
    
    classes.forEach(c => {
      const desvio = c.xm - media;
      const desvioQuadrado = desvio ** 2;
      c.desvio = desvio;
      c.desvioQuadrado = desvioQuadrado;
      somaQuadrados += desvioQuadrado * c.fi;
    });

    let variancia: number;
    if (this.tipoDadoEstatistico() === 'amostral') {
      variancia = somaQuadrados / (total - 1);
    } else {
      variancia = somaQuadrados / total;
    }
    const desvioPadrao = Math.sqrt(variancia);

    const metade = total / 2;
    let freqAcumulada = 0;
    let classeMediana = null;
    let freqAcumuladaAnterior = 0;

    for (const c of classes) {
      freqAcumuladaAnterior = freqAcumulada;
      freqAcumulada += c.fi;
      if (freqAcumulada >= metade) {
        classeMediana = c;
        break;
      }
    }

    let mediana = media;
    if (classeMediana) {
      const amplitude = classeMediana.limiteSuperior - classeMediana.limiteInferior + 1;
      mediana = classeMediana.limiteInferior + 
                ((metade - freqAcumuladaAnterior) / classeMediana.fi) * amplitude;
    }

    let moda: number[] | string = [];
    const maiorFi = Math.max(...classes.map(c => c.fi));
    const classesModais = classes.filter(c => c.fi === maiorFi);
    
    if (classesModais.length === 1) {
      const classeModal = classesModais[0];
      const amplitude = classeModal.limiteSuperior - classeModal.limiteInferior + 1;
      const index = classes.findIndex(c => c.classe === classeModal.classe);
      
      const freqAnterior = index > 0 ? classes[index - 1].fi : 0;
      const freqPosterior = index < classes.length - 1 ? classes[index + 1].fi : 0;
      
      const delta1 = classeModal.fi - freqAnterior;
      const delta2 = classeModal.fi - freqPosterior;
      
      if (delta1 + delta2 > 0) {
        const modaValor = classeModal.limiteInferior + (delta1 / (delta1 + delta2)) * amplitude;
        moda = [Number(modaValor.toFixed(2))];
      } else {
        moda = [classeModal.xm];
      }
    } else if (classesModais.length > 1) {
      moda = "Múltiplas modas";
    } else {
      moda = "Amodal";
    }

    const quartis = this.calcularQuartisAgrupados(classes, total);

    const cv = media !== 0 ? (desvioPadrao / Math.abs(media)) * 100 : 0;

    return {
      media,
      mediana,
      moda,
      variancia,
      desvioPadrao,
      amplitude: Math.max(...classes.map(c => c.limiteSuperior)) - Math.min(...classes.map(c => c.limiteInferior)),
      cv,
      quartis,
      somaQuadrados
    };
  }

  calcularQuartisAgrupados(classes: any[], total: number) {
    const posQ1 = total / 4;
    const posQ2 = total / 2;
    const posQ3 = (3 * total) / 4;
    
    let freqAcumulada = 0;
    let q1 = 0, q2 = 0, q3 = 0;
    
    for (const c of classes) {
      const freqAnterior = freqAcumulada;
      freqAcumulada += c.fi;
      
      if (q1 === 0 && freqAcumulada >= posQ1) {
        const amplitude = c.limiteSuperior - c.limiteInferior + 1;
        q1 = c.limiteInferior + ((posQ1 - freqAnterior) / c.fi) * amplitude;
      }
      if (q2 === 0 && freqAcumulada >= posQ2) {
        const amplitude = c.limiteSuperior - c.limiteInferior + 1;
        q2 = c.limiteInferior + ((posQ2 - freqAnterior) / c.fi) * amplitude;
      }
      if (q3 === 0 && freqAcumulada >= posQ3) {
        const amplitude = c.limiteSuperior - c.limiteInferior + 1;
        q3 = c.limiteInferior + ((posQ3 - freqAnterior) / c.fi) * amplitude;
      }
    }
    
    return { q1, q2, q3 };
  }

  setTipoCalculo(tipo: any) {
    this.calculoService.setTipoCalculo(tipo);
  }

  trackTipoByValue(_index: number, item: { value: string; label: string }) {
    return item.value;
  }

  applyTipo(tipo: { value: string; label: string }) {
    this.setTipoCalculo(tipo.value);
  }

  isRetornoSelecionado(retorno: string): boolean {
    return this.retornosSelecionados().includes(retorno as any);
  }

  toggleRetorno(retorno: string) {
    if (this.isRetornoSelecionado(retorno)) {
      this.calculoService.removerRetorno(retorno as any);
    } else {
      this.calculoService.adicionarRetorno(retorno as any);
    }
  }

  get podeCalcular(): () => boolean {
    return () => {
      if (this.tipoAnalise() === 'naoAgrupada') {
        return this.dadosProcessados().length > 0 && this.retornosSelecionados().length > 0;
      } else {
        return this.classesAgrupadas().length > 0 && this.retornosSelecionados().length > 0;
      }
    };
  }

  async calcular() {
    try {
      if (this.tipoAnalise() === 'agrupada') {
        this.isLoadingLocal.set(true);
        this.errorLocal.set(null);
        
        const estatisticas = this.calcularEstatisticasAgrupadas();
        
        if (!estatisticas) {
          this.errorLocal.set('Erro ao calcular estatísticas agrupadas');
          this.isLoadingLocal.set(false);
          return;
        }
        
        // Criar tabela de frequência completa (igual ao Python)
        const tabelaFrequencia = this.classesAgrupadas().map(c => ({
          classe: c.xi,
          fi: c.fi,
          xm: c.xm,
          xmFi: c.xmFi,
          desvio: c.desvio,
          desvioQuadrado: c.desvioQuadrado
        }));
        
        const resultadosAgrupados: ResultadoAgrupado = {
          retornos: this.retornosSelecionados(),
          resultados: {
            medidasPosicao: {
              media: estatisticas.media,
              mediana: estatisticas.mediana,
              moda: estatisticas.moda,
              quartis: estatisticas.quartis
            },
            medidasDispersao: {
              variancia: estatisticas.variancia,
              desvioPadrao: estatisticas.desvioPadrao,
              amplitude: estatisticas.amplitude,
              coeficienteVariacao: estatisticas.cv
            }
          },
          numClasses: this.numeroClasses(),
          amplitudeClasse: this.amplitudeClasse(),
          tabelaFrequencia
        };
        
        this.resultadosAgrupados.set(resultadosAgrupados);
        this.isLoadingLocal.set(false);
        
      } else {
        await this.calculoService.calcular();
      }
      this.updateChart();
    } catch (error) {
      console.error('Erro ao calcular:', error);
      if (this.tipoAnalise() === 'agrupada') {
        this.errorLocal.set('Erro ao processar os dados');
        this.isLoadingLocal.set(false);
      }
    }
  }

  getRetornoLabel(retorno: string): string {
    const map: Record<string, string> = {
      medidasPosicao: '📊 Medidas de Posição',
      medidasDispersao: '📏 Medidas de Dispersão',
      assimetriaCurtose: '📐 Assimetria e Curtose',
      correlacaoPearson: '🔄 Correlação de Pearson',
      regressaoLinear: '📈 Regressão Linear'
    };
    return map[retorno] || retorno;
  }

  getTermosRelacionados(): string {
    const termos = this.glossaryService.termos()
      .filter(t => this.retornosSelecionados().some(r => r.includes(t.categoria)))
      .map(t => t.termo)
      .join(' ');
    return termos;
  }

  async exportarPDF() {
    const resultados = this.resultadosExibicao();
    if (!resultados) return;

    const termos = this.glossaryService.termos()
      .filter(t => this.retornosSelecionados().some(r => r.includes(t.categoria)));

    await this.pdfService.gerarRelatorioResultados(resultados as any, termos);
  }

  scrollToCalculator() {
    document.getElementById('calculator')?.scrollIntoView({ behavior: 'smooth' });
  }

  // Utilitários de formatação
  formatarNumero(valor: number | undefined): string {
    if (valor === undefined || valor === null) return '-';
    return valor.toFixed(4).replace('.', ',');
  }

  formatarModa(moda: number[] | string | undefined): string {
    if (!moda) return '-';
    if (typeof moda === 'string') return moda;
    if (Array.isArray(moda) && moda.length === 0) return 'Amodal';
    if (Array.isArray(moda) && moda.length === 1) return this.formatarNumero(moda[0]);
    if (Array.isArray(moda)) return moda.map(v => this.formatarNumero(v)).join(', ');
    return String(moda);
  }

  // Getter para error
  get errorAtual(): string | null {
    if (this.tipoAnalise() === 'agrupada') {
      return this.errorLocal();
    }
    return this.error();
  }

  private initChart() {
    if (!this.chartCanvas) return;
    const ctx = this.chartCanvas.nativeElement.getContext('2d');
    this.chart = new Chart(ctx, {
      type: 'line',
      data: { labels: [], datasets: [] },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { labels: { color: '#fff' } }
        },
        scales: {
          y: { grid: { color: 'rgba(255,255,255,0.1)' }, ticks: { color: '#fff' } },
          x: { grid: { color: 'rgba(255,255,255,0.1)' }, ticks: { color: '#fff' } }
        }
      }
    });
  }

  private updateChart() {
    const resultados = this.resultadosExibicao();
    if (!resultados || !this.chart) return;
  }

  // Type guards
  isResultadoCalculo(resultado: ResultadoExibicao | null): resultado is ResultadoCalculo {
    return resultado !== null && 'tipo' in resultado && 'timestamp' in resultado;
  }
  
  isResultadoAgrupado(resultado: ResultadoExibicao | null): resultado is ResultadoAgrupado {
    return resultado !== null && 'numClasses' in resultado;
  }
  
  // Métodos seguros para acessar propriedades
  getAssimetriaCurtose(resultado: ResultadoExibicao | null) {
    if (!resultado) return null;
    if (this.isResultadoCalculo(resultado)) {
      return resultado.resultados['assimetriaCurtose'];
    }
    return null;
  }
  
  getCorrelacaoPearson(resultado: ResultadoExibicao | null) {
    if (!resultado) return null;
    if (this.isResultadoCalculo(resultado)) {
      return resultado.resultados['correlacaoPearson'];
    }
    return null;
  }
  
  getMedidasPosicao(resultado: ResultadoExibicao | null) {
    if (!resultado) return null;
    if (this.isResultadoCalculo(resultado)) {
      return resultado.resultados['medidasPosicao'];
    } else {
      return resultado.resultados.medidasPosicao;
    }
  }
  
  getMedidasDispersao(resultado: ResultadoExibicao | null) {
    if (!resultado) return null;
    if (this.isResultadoCalculo(resultado)) {
      return resultado.resultados['medidasDispersao'];
    } else {
      return resultado.resultados.medidasDispersao;
    }
  }
}


