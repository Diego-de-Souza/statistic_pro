export type TipoDadoEstatistico = 'populacional' | 'amostral';
export type TipoAnalise = 'naoAgrupada' | 'agrupada';

export interface DadosDescritivaInput {
  valores: number[];
  tipoDado: TipoDadoEstatistico;
  tipoAnalise: TipoAnalise;
  
  // Para análise agrupada
  numeroClasses?: number;
  amplitudeClasse?: number;
  metodoClasses?: 'auto' | 'manual';
}

export interface MedidasPosicao {
  media: number;
  mediana: number;
  moda: number[] | string;
  quartis: {
    q1: number;
    q2: number; // mediana
    q3: number;
  };
  decis: number[]; // 10 decis (d1 a d9)
  percentis: {
    p10: number;
    p25: number; // q1
    p50: number; // mediana
    p75: number; // q3
    p90: number;
    p95: number;
    p99: number;
  };
}

export interface MedidasDispersao {
  amplitude: number;
  variancia: number;
  desvioPadrao: number;
  coeficienteVariacao: number;
  erroPadrao: number;
  
  // Medidas baseadas em quartis
  amplitudeInterquartil: number;
  desvioQuartil: number;
  
  // Momentos
  somaQuadrados: number;
  somaCubos?: number;
  somaQuartos?: number;
}

export interface MedidasForma {
  assimetria: number;
  interpretacaoAssimetria: string;
  curtose: number;
  interpretacaoCurtose: string;
}

export interface TabelaFrequenciaNaoAgrupada {
  id: number;
  xi: number;           // Valor
  fi: number;           // Frequência absoluta
  xiFi: number;         // Xi * fi
  desvio: number;       // Xi - média
  desvioQuadrado: number; // (Xi - média)²
  freqRelativa: string; // Frequência relativa (%)
  freqAcumulada: number; // Frequência acumulada
}

export interface ClasseAgrupada {
  classe: number;
  limiteInferior: number;
  limiteSuperior: number;
  xi: string;           // Representação do intervalo
  fi: number;           // Frequência absoluta
  xm: number;           // Ponto médio
  xmFi: number;         // Xm * fi
  desvio: number;       // Xm - média
  desvioQuadrado: number; // (Xm - média)²
}

export interface TabelaFrequenciaAgrupada {
  classe: string;
  fi: number;
  xm: number;
  xmFi: number;
  desvio: number;
  desvioQuadrado: number;
  freqRelativa: number;
  freqAcumulada: number;
}

export interface EstatisticasOrdenacao {
  minimo: number;
  maximo: number;
  primeiroQuartil: number;
  terceiroQuartil: number;
  mediana: number;
  outliers: number[];
}

export interface ResultadoDescritiva {
  // Metadados
  tipoDado: TipoDadoEstatistico;
  tipoAnalise: TipoAnalise;
  n: number; // Total de observações
  
  // Medidas resumo
  medidasPosicao: MedidasPosicao;
  medidasDispersao: MedidasDispersao;
  medidasForma?: MedidasForma; // Opcional para análise agrupada
  
  // Tabelas de frequência
  tabelaFrequencia: TabelaFrequenciaNaoAgrupada[] | TabelaFrequenciaAgrupada[];
  
  // Estatísticas de ordenação
  ordenacao: EstatisticasOrdenacao;
  
  // Para análise agrupada
  classes?: {
    numeroClasses: number;
    amplitudeClasse: number;
    classes: ClasseAgrupada[];
  };
  
  // Interpretações textuais
  interpretacoes: {
    posicao: string;
    dispersao: string;
    forma?: string;
    geral: string;
  };
  
  // Timestamp
  timestamp: Date;
}