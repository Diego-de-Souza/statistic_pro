export type DistribuicaoTipo = 
  | 'binomial'           // Distribuição Binomial (discreta)
  | 'poisson'            // Distribuição de Poisson (discreta)
  | 'normal'             // Distribuição Normal (contínua)
  | 'normalPadrao'       // Distribuição Normal Padrão (Z)
  | 'tStudent'           // Distribuição t de Student
  | 'quiQuadrado'        // Distribuição Qui-quadrado (χ²)
  | 'fSnedecor'          // Distribuição F de Snedecor
  | 'exponencial'        // Distribuição Exponencial
  | 'uniforme'           // Distribuição Uniforme
  | 'geometrica'         // Distribuição Geométrica
  | 'hipergeometrica';   // Distribuição Hipergeométrica

export type ProbabilidadeInput = {
  distribuicao: DistribuicaoTipo;
  
  // Parâmetros específicos para cada distribuição
  parametros: {
    // Binomial
    n?: number;           // Número de tentativas
    p?: number;           // Probabilidade de sucesso
    
    // Poisson
    lambda?: number;      // Taxa média
    
    // Normal
    media?: number;       // Média (μ)
    desvio?: number;      // Desvio padrão (σ)
    
    // t-Student
    gl?: number;          // Graus de liberdade
    
    // Qui-quadrado
    glChi?: number;       // Graus de liberdade
    
    // F-Snedecor
    gl1?: number;         // Graus de liberdade do numerador
    gl2?: number;         // Graus de liberdade do denominador
    
    // Exponencial
    taxa?: number;        // Taxa (λ)
    
    // Uniforme
    min?: number;         // Valor mínimo (a)
    max?: number;         // Valor máximo (b)
    
    // Geométrica
    pGeo?: number;        // Probabilidade de sucesso
    
    // Hipergeométrica
    N?: number;           // Tamanho da população
    K?: number;           // Número de sucessos na população
    nHiper?: number;      // Tamanho da amostra
  };
  
  // Tipo de cálculo
  tipoCalculo: 'pontual' | 'acumulada' | 'inversa' | 'intervalo';
  
  // Valores para cálculo
  x?: number;             // Valor para probabilidade pontual
  xMin?: number;          // Limite inferior para intervalo
  xMax?: number;          // Limite superior para intervalo
  probabilidade?: number; // Probabilidade para cálculo inverso (quantil)
  
  // Caudas
  cauda?: 'bilateral' | 'unilateralEsquerda' | 'unilateralDireita';
}

export interface ProbabilidadeResultado {
  distribuicao: DistribuicaoTipo;
  nomeDistribuicao: string;
  descricao: string;
  
  // Parâmetros utilizados
  parametros: Record<string, number>;
  
  // Resultados
  probabilidadePontual?: number;     // P(X = x)
  probabilidadeAcumulada?: number;    // P(X ≤ x) ou P(X ≥ x)
  probabilidadeIntervalo?: number;    // P(xMin ≤ X ≤ xMax)
  quantil?: number;                   // Valor x tal que P(X ≤ x) = p
  
  // Valores críticos
  valorCritico?: number;               // Para testes de hipótese
  
  // Estatísticas da distribuição
  media: number;
  variancia: number;
  desvio: number;
  assimetria?: number;
  curtose?: number;
  
  // Funções características
  funcaoProbabilidade?: string;        // Fórmula da função de probabilidade/densidade
  funcaoDistribuicao?: string;         // Fórmula da FDA
  
  // Gráfico
  dadosGrafico: {
    x: number[];
    y: number[];
  };
  
  // Interpretação
  interpretacao: string;
}

export interface TabelaDistribuicao {
  nome: string;
  valores: Array<{
    x: number;
    probabilidade: number;
    acumulada: number;
  }>;
}