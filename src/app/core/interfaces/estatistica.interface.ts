export type TipoCalculo = 
  | 'descritiva'
  | 'correlacao'
  | 'regressao'
  | 'testeHipotese'
  | 'anova'
  | 'probabilidade';

export type RetornoCalculo = 
  | 'medidasPosicao'
  | 'medidasDispersao'
  | 'assimetriaCurtose'
  | 'correlacaoPearson'
  | 'regressaoLinear'
  | 'testeT'
  | 'quiQuadrado'
  | 'anova'
  | 'distribuicaoNormal'
  | 'intervaloConfianca';

export interface DadosEstatisticos {
  valores: number[];
  variavelX?: number[];
  variavelY?: number[];
  tipoAnalise?: 'simples' | 'agrupado';
  classes?: Array<{
    classe: string;
    limiteInferior: number;
    limiteSuperior: number;
    pontoMedio: number;
    frequencia: number;
  }>;
}

export interface ResultadoCalculo {
  tipo: TipoCalculo;
  retornos: RetornoCalculo[];
  resultados: Record<string, any>;
  timestamp: Date;
  dadosOriginais: DadosEstatisticos;
}

export interface MedidasPosicao {
  media: number;
  mediana: number;
  moda: number[];
  quartis: {
    q1: number;
    q2: number;
    q3: number;
  };
  percentis: Record<number, number>;
  minimo: number;
  maximo: number;
}

export interface MedidasDispersao {
  variancia: number;
  desvioPadrao: number;
  amplitude: number;
  amplitudeInterquartil: number;
  coeficienteVariacao: number;
  erroPadrao: number;
}

export interface AssimetriaCurtose {
  assimetria: number;
  curtose: number;
  interpretacaoAssimetria: string;
  interpretacaoCurtose: string;
}

export interface CorrelacaoPearson {
  coeficiente: number;
  pValor: number;
  interpretacao: string;
  forcaCorrelacao: string;
}

export interface RegressaoLinear {
  coeficienteAngular: number;
  intercepto: number;
  rQuadrado: number;
  rQuadradoAjustado: number;
  equacao: string;
  residuos: number[];
  previsoes: number[];
}

export interface TermoGlossario {
  id: string;
  termo: string;
  definicao: string;
  formula?: string;
  exemplo?: string;
  categoria: 'basico' | 'descritiva' | 'inferencial' | 'probabilidade' | 'testes';
  tags: string[];
}