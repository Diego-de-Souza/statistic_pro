import { Injectable, signal, computed } from '@angular/core';
import { 
  DadosEstatisticos, 
  ResultadoCalculo, 
  TipoCalculo, 
  RetornoCalculo,
  MedidasPosicao,
  MedidasDispersao,
  AssimetriaCurtose,
  CorrelacaoPearson,
  RegressaoLinear
} from '../interfaces/estatistica.interface';
import * as math from 'mathjs';
import { BehaviorSubject, Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class CalculoService {
  // Signals para estado reativo
  private dadosSource = signal<DadosEstatisticos | null>(null);
  private tipoCalculoSource = signal<TipoCalculo>('descritiva');
  private retornosSelecionadosSource = signal<RetornoCalculo[]>([]);
  private resultadosSource = signal<ResultadoCalculo | null>(null);
  private isLoadingSource = signal<boolean>(false);
  private errorSource = signal<string | null>(null);

  // Signals públicos readonly
  readonly dados = this.dadosSource.asReadonly();
  readonly tipoCalculo = this.tipoCalculoSource.asReadonly();
  readonly retornosSelecionados = this.retornosSelecionadosSource.asReadonly();
  readonly resultados = this.resultadosSource.asReadonly();
  readonly isLoading = this.isLoadingSource.asReadonly();
  readonly error = this.errorSource.asReadonly();

  // Computed signals para métricas derivadas
  readonly hasData = computed(() => this.dadosSource() !== null);
  readonly hasResultados = computed(() => this.resultadosSource() !== null);
  readonly totalRetornosSelecionados = computed(() => this.retornosSelecionadosSource().length);

  // BehaviorSubjects para streams reativas
  private calculoRealizadoSubject = new BehaviorSubject<ResultadoCalculo | null>(null);
  calculoRealizado$: Observable<ResultadoCalculo | null> = this.calculoRealizadoSubject.asObservable();

  constructor() {}

  // Setters com validação
  setDados(dados: DadosEstatisticos): void {
    this.dadosSource.set(dados);
    this.errorSource.set(null);
  }

  setTipoCalculo(tipo: TipoCalculo): void {
    this.tipoCalculoSource.set(tipo);
    this.limparResultados();
  }

  setRetornosSelecionados(retornos: RetornoCalculo[]): void {
    this.retornosSelecionadosSource.set(retornos);
  }

  adicionarRetorno(retorno: RetornoCalculo): void {
    this.retornosSelecionadosSource.update(atual => 
      atual.includes(retorno) ? atual : [...atual, retorno]
    );
  }

  removerRetorno(retorno: RetornoCalculo): void {
    this.retornosSelecionadosSource.update(atual => 
      atual.filter(r => r !== retorno)
    );
  }

  limparResultados(): void {
    this.resultadosSource.set(null);
    this.calculoRealizadoSubject.next(null);
  }

  // Método principal de cálculo
  async calcular(): Promise<ResultadoCalculo> {
    const dados = this.dadosSource();
    const tipo = this.tipoCalculoSource();
    const retornos = this.retornosSelecionadosSource();

    if (!dados) {
      throw new Error('Nenhum dado fornecido para cálculo');
    }

    if (retornos.length === 0) {
      throw new Error('Selecione pelo menos um tipo de retorno');
    }

    this.isLoadingSource.set(true);
    this.errorSource.set(null);

    try {
      const resultados: Record<string, any> = {};

      // Processa cada retorno selecionado
      for (const retorno of retornos) {
        switch (retorno) {
          case 'medidasPosicao':
            resultados['medidasPosicao'] = this.calcularMedidasPosicao(dados.valores);
            break;
          case 'medidasDispersao':
            resultados['medidasDispersao'] = this.calcularMedidasDispersao(dados.valores);
            break;
          case 'assimetriaCurtose':
            resultados['assimetriaCurtose'] = this.calcularAssimetriaCurtose(dados.valores);
            break;
          case 'correlacaoPearson':
            if (dados.variavelX && dados.variavelY) {
              resultados['correlacaoPearson'] = this.calcularCorrelacaoPearson(
                dados.variavelX, 
                dados.variavelY
              );
            }
            break;
          case 'regressaoLinear':
            if (dados.variavelX && dados.variavelY) {
              resultados['regressaoLinear'] = this.calcularRegressaoLinear(
                dados.variavelX, 
                dados.variavelY
              );
            }
            break;
          // Adicionar mais casos conforme necessário
        }
      }

      const resultado: ResultadoCalculo = {
        tipo,
        retornos,
        resultados,
        timestamp: new Date(),
        dadosOriginais: dados
      };

      this.resultadosSource.set(resultado);
      this.calculoRealizadoSubject.next(resultado);
      
      return resultado;

    } catch (error) {
      const mensagem = error instanceof Error ? error.message : 'Erro ao realizar cálculo';
      this.errorSource.set(mensagem);
      throw error;
    } finally {
      this.isLoadingSource.set(false);
    }
  }

  // Métodos privados de cálculo
  private calcularMedidasPosicao(valores: number[]): MedidasPosicao {
    const sorted = [...valores].sort((a, b) => a - b);
    const n = sorted.length;

    // Média
    const media = valores.reduce((a, b) => a + b, 0) / n;

    // Mediana
    const mediana = n % 2 === 0
      ? (sorted[n/2 - 1] + sorted[n/2]) / 2
      : sorted[Math.floor(n/2)];

    // Moda
    const frequencia = new Map<number, number>();
    valores.forEach(v => frequencia.set(v, (frequencia.get(v) || 0) + 1));
    const maxFreq = Math.max(...frequencia.values());
    const moda = Array.from(frequencia.entries())
      .filter(([_, freq]) => freq === maxFreq)
      .map(([valor]) => valor);

    // Quartis
    const q1 = this.percentil(sorted, 25);
    const q2 = mediana;
    const q3 = this.percentil(sorted, 75);

    // Percentis (10, 25, 75, 90)
    const percentis: Record<number, number> = {};
    [10, 25, 75, 90].forEach(p => {
      percentis[p] = this.percentil(sorted, p);
    });

    return {
      media: Number(media.toFixed(4)),
      mediana: Number(mediana.toFixed(4)),
      moda: moda.map(m => Number(m.toFixed(4))),
      quartis: {
        q1: Number(q1.toFixed(4)),
        q2: Number(q2.toFixed(4)),
        q3: Number(q3.toFixed(4))
      },
      percentis,
      minimo: sorted[0],
      maximo: sorted[n - 1]
    };
  }

  private calcularMedidasDispersao(valores: number[]): MedidasDispersao {
    const n = valores.length;
    const media = valores.reduce((a, b) => a + b, 0) / n;
    
    // Variância
    const variancia = valores.reduce((acc, val) => 
      acc + Math.pow(val - media, 2), 0) / (n - 1);
    
    // Desvio padrão
    const desvioPadrao = Math.sqrt(variancia);
    
    // Amplitude
    const amplitude = Math.max(...valores) - Math.min(...valores);
    
    // Amplitude interquartil
    const sorted = [...valores].sort((a, b) => a - b);
    const q1 = this.percentil(sorted, 25);
    const q3 = this.percentil(sorted, 75);
    const amplitudeInterquartil = q3 - q1;
    
    // Coeficiente de variação
    const coeficienteVariacao = (desvioPadrao / Math.abs(media)) * 100;
    
    // Erro padrão
    const erroPadrao = desvioPadrao / Math.sqrt(n);

    return {
      variancia: Number(variancia.toFixed(4)),
      desvioPadrao: Number(desvioPadrao.toFixed(4)),
      amplitude: Number(amplitude.toFixed(4)),
      amplitudeInterquartil: Number(amplitudeInterquartil.toFixed(4)),
      coeficienteVariacao: Number(coeficienteVariacao.toFixed(2)),
      erroPadrao: Number(erroPadrao.toFixed(4))
    };
  }

  private calcularAssimetriaCurtose(valores: number[]): AssimetriaCurtose {
    const n = valores.length;
    const media = valores.reduce((a, b) => a + b, 0) / n;
    const desvioPadrao = Math.sqrt(
      valores.reduce((acc, val) => acc + Math.pow(val - media, 2), 0) / (n - 1)
    );

    // Assimetria (Skewness)
    const assimetria = valores.reduce((acc, val) => 
      acc + Math.pow((val - media) / desvioPadrao, 3), 0) * (n / ((n - 1) * (n - 2)));

    // Curtose
    const curtose = valores.reduce((acc, val) => 
      acc + Math.pow((val - media) / desvioPadrao, 4), 0) * 
      (n * (n + 1) / ((n - 1) * (n - 2) * (n - 3))) - 
      (3 * Math.pow(n - 1, 2) / ((n - 2) * (n - 3)));

    // Interpretações
    let interpretacaoAssimetria = '';
    if (Math.abs(assimetria) < 0.5) {
      interpretacaoAssimetria = 'Distribuição aproximadamente simétrica';
    } else if (assimetria > 0) {
      interpretacaoAssimetria = 'Assimetria positiva (cauda à direita)';
    } else {
      interpretacaoAssimetria = 'Assimetria negativa (cauda à esquerda)';
    }

    let interpretacaoCurtose = '';
    if (Math.abs(curtose) < 0.5) {
      interpretacaoCurtose = 'Distribuição mesocúrtica (normal)';
    } else if (curtose > 0) {
      interpretacaoCurtose = 'Distribuição leptocúrtica (caudas pesadas)';
    } else {
      interpretacaoCurtose = 'Distribuição platicúrtica (caudas leves)';
    }

    return {
      assimetria: Number(assimetria.toFixed(4)),
      curtose: Number(curtose.toFixed(4)),
      interpretacaoAssimetria,
      interpretacaoCurtose
    };
  }

  private calcularCorrelacaoPearson(x: number[], y: number[]): CorrelacaoPearson {
    const n = Math.min(x.length, y.length);
    const mediaX = x.reduce((a, b) => a + b, 0) / n;
    const mediaY = y.reduce((a, b) => a + b, 0) / n;

    let somaXY = 0;
    let somaX2 = 0;
    let somaY2 = 0;

    for (let i = 0; i < n; i++) {
      const dx = x[i] - mediaX;
      const dy = y[i] - mediaY;
      somaXY += dx * dy;
      somaX2 += dx * dx;
      somaY2 += dy * dy;
    }

    const r = somaXY / Math.sqrt(somaX2 * somaY2);
    
    // Teste t para significância
    const t = r * Math.sqrt((n - 2) / (1 - r * r));
    const pValor = 2 * (1 - this.distribuicaoT(Math.abs(t), n - 2));

    // Interpretação da força da correlação
    let forcaCorrelacao = '';
    const absR = Math.abs(r);
    if (absR < 0.3) forcaCorrelacao = 'Fraca';
    else if (absR < 0.5) forcaCorrelacao = 'Moderada';
    else if (absR < 0.7) forcaCorrelacao = 'Forte';
    else if (absR < 0.9) forcaCorrelacao = 'Muito forte';
    else forcaCorrelacao = 'Perfeita';

    const interpretacao = r > 0 
      ? 'Correlação positiva: quando uma variável aumenta, a outra tende a aumentar'
      : 'Correlação negativa: quando uma variável aumenta, a outra tende a diminuir';

    return {
      coeficiente: Number(r.toFixed(4)),
      pValor: Number(pValor.toFixed(6)),
      interpretacao,
      forcaCorrelacao
    };
  }

  private calcularRegressaoLinear(x: number[], y: number[]): RegressaoLinear {
    const n = Math.min(x.length, y.length);
    const mediaX = x.reduce((a, b) => a + b, 0) / n;
    const mediaY = y.reduce((a, b) => a + b, 0) / n;

    let somaXY = 0;
    let somaX2 = 0;
    let somaY2 = 0;

    for (let i = 0; i < n; i++) {
      const dx = x[i] - mediaX;
      const dy = y[i] - mediaY;
      somaXY += dx * dy;
      somaX2 += dx * dx;
      somaY2 += dy * dy;
    }

    const coeficienteAngular = somaXY / somaX2;
    const intercepto = mediaY - coeficienteAngular * mediaX;

    // Previsões e resíduos
    const previsoes = x.map(xi => intercepto + coeficienteAngular * xi);
    const residuos = y.map((yi, i) => yi - previsoes[i]);

    // R²
    const sqe = residuos.reduce((acc, r) => acc + r * r, 0);
    const sqt = y.reduce((acc, yi) => acc + Math.pow(yi - mediaY, 2), 0);
    const rQuadrado = 1 - (sqe / sqt);

    // R² ajustado
    const rQuadradoAjustado = 1 - ((1 - rQuadrado) * (n - 1) / (n - 2));

    return {
      coeficienteAngular: Number(coeficienteAngular.toFixed(4)),
      intercepto: Number(intercepto.toFixed(4)),
      rQuadrado: Number(rQuadrado.toFixed(4)),
      rQuadradoAjustado: Number(rQuadradoAjustado.toFixed(4)),
      equacao: `y = ${coeficienteAngular.toFixed(4)}x ${intercepto >= 0 ? '+' : '-'} ${Math.abs(intercepto).toFixed(4)}`,
      residuos: residuos.map(r => Number(r.toFixed(4))),
      previsoes: previsoes.map(p => Number(p.toFixed(4)))
    };
  }

  private percentil(sorted: number[], percentil: number): number {
    const index = (percentil / 100) * (sorted.length - 1);
    if (Number.isInteger(index)) {
      return sorted[index];
    }
    const lower = Math.floor(index);
    const upper = Math.ceil(index);
    const weight = index - lower;
    return sorted[lower] * (1 - weight) + sorted[upper] * weight;
  }

  private distribuicaoT(t: number, df: number): number {
    // Aproximação da distribuição t
    // Implementação simplificada - em produção usar biblioteca estatística
    const x = df / (df + t * t);
    return 0.5 * (1 + this.regBetaln(0.5, 0.5 * df) * 
           this.betaIncReg(0.5 * df, 0.5, x));
  }

  private regBetaln(a: number, b: number): number {
    return Math.exp(this.lgamma(a) + this.lgamma(b) - this.lgamma(a + b));
  }

  private betaIncReg(a: number, b: number, x: number): number {
    // Implementação simplificada
    return 0.5;
  }

  private lgamma(x: number): number {
    // Aproximação de Lanczos para log gamma
    return math.log(gamma(x));
  }
}

// Função gamma para números reais
function gamma(x: number): number {
  const p = [0.99999999999980993, 676.5203681218851, -1259.1392167224028,
             771.32342877765313, -176.61502916214059, 12.507343278686905,
             -0.13857109526572012, 9.9843695780195716e-6, 1.5056327351493116e-7];
  const g = 7;
  if (x < 0.5) return Math.PI / (Math.sin(Math.PI * x) * gamma(1 - x));
  x -= 1;
  let a = p[0];
  const t = x + g + 0.5;
  for (let i = 1; i < p.length; i++) {
    a += p[i] / (x + i);
  }
  return Math.sqrt(2 * Math.PI) * Math.pow(t, x + 0.5) * Math.exp(-t) * a;
}