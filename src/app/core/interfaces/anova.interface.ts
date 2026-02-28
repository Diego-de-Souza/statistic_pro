export type AnovaTipo = 
  | 'umFator'           // ANOVA de um fator (one-way)
  | 'doisFatores'       // ANOVA de dois fatores (two-way)
  | 'medidasRepetidas'  // ANOVA com medidas repetidas
  | 'ancova';           // ANCOVA (com covariável)

export type TestePostHoc = 
  | 'tukey'             // Teste de Tukey HSD
  | 'bonferroni'        // Correção de Bonferroni
  | 'scheffe'           // Teste de Scheffé
  | 'dunnett'           // Teste de Dunnett (comparação com controle)
  | 'lsd';              // LSD de Fisher

export interface GrupoAnova {
  nome: string;
  valores: number[];
  tamanho: number;
  media: number;
  variancia: number;
  desvio: number;
}

export interface AnovaUmFatorInput {
  grupos: GrupoAnova[];
  nivelConfianca?: number;           // Padrão: 0.95
  testePostHoc?: TestePostHoc;       // Teste post-hoc opcional
  grupoControle?: string;             // Para teste de Dunnett
}

export interface AnovaDoisFatoresInput {
  fatorA: {
    nome: string;
    niveis: string[];
  };
  fatorB: {
    nome: string;
    niveis: string[];
  };
  dados: Array<{
    valor: number;
    fatorA: string;   // Nível do fator A
    fatorB: string;   // Nível do fator B
    replicacao?: number;  // Número da replicação (se houver)
  }>;
  nivelConfianca?: number;  // Padrão: 0.95
  interacao?: boolean;      // Incluir termo de interação? (padrão: true)
}

export interface AnovaResultado {
  tipo: AnovaTipo;
  nomeTeste: string;
  descricao: string;
  
  // Estatísticas descritivas por grupo
  grupos: GrupoAnova[];
  
  // Tabela ANOVA
  tabelaAnova: {
    fonte: string[];
    sq: number[];        // Soma de quadrados
    gl: number[];        // Graus de liberdade
    mq: number[];        // Quadrado médio
    F: number[];         // Estatística F
    pValor: number[];    // P-valor
    significativo: boolean[];
  };
  
  // Estatísticas globais
  totalObservacoes: number;
  mediaGeral: number;
  sqTotal: number;
  sqEntre: number;
  sqDentro: number;
  
  // Tamanho do efeito
  etaQuadrado: number;           // η² (eta-quadrado)
  etaQuadradoParcial?: number;   // η² parcial (para múltiplos fatores)
  omegaQuadrado: number;         // ω² (ômega-quadrado)
  interpretacaoEfeito: string;
  
  // Testes post-hoc
  testesPostHoc?: {
    tipo: TestePostHoc;
    comparacoes: Array<{
      grupo1: string;
      grupo2: string;
      diferenca: number;
      erroPadrao: number;
      estatistica: number;
      pValor: number;
      significativo: boolean;
      icInferior: number;
      icSuperior: number;
    }>;
  };
  
  // Pressupostos
  pressupostos: {
    normalidade: {
      shapiroWilk: number[];      // Estatística W para cada grupo
      pValorNormalidade: number[];
      atendido: boolean;
    };
    homogeneidade: {
      levene: number;              // Estatística de Levene
      pValorLevene: number;
      atendido: boolean;
    };
    independencia: {
      atendido: boolean;
      observacao?: string;
    };
  };
  
  // Interpretação
  interpretacao: string;
  
  // Dados para gráficos
  graficos: {
    boxplot: Array<{
      grupo: string;
      min: number;
      q1: number;
      mediana: number;
      q3: number;
      max: number;
      outliers: number[];
    }>;
    medios: Array<{
      grupo: string;
      media: number;
      desvio: number;
      icInferior: number;
      icSuperior: number;
    }>;
  };
}

export interface AnovaDoisFatoresResultado extends Omit<AnovaResultado, 'tabelaAnova'> {
  fatorA: {
    nome: string;
    niveis: string[];
    sq: number;
    gl: number;
    mq: number;
    F: number;
    pValor: number;
    significativo: boolean;
    etaQuadradoParcial: number;
  };
  fatorB: {
    nome: string;
    niveis: string[];
    sq: number;
    gl: number;
    mq: number;
    F: number;
    pValor: number;
    significativo: boolean;
    etaQuadradoParcial: number;
  };
  interacao?: {
    sq: number;
    gl: number;
    mq: number;
    F: number;
    pValor: number;
    significativo: boolean;
    etaQuadradoParcial: number;
  };
  erro: {
    sq: number;
    gl: number;
    mq: number;
  };
}