export type TesteTipo = 
  | 'zTesteUmaAmostra'      // Teste Z para uma amostra
  | 'tTesteUmaAmostra'      // Teste t para uma amostra
  | 'tTesteDuasAmostras'    // Teste t para duas amostras independentes
  | 'tTestePareado'         // Teste t pareado
  | 'proporcaoUmaAmostra'   // Teste de proporção para uma amostra
  | 'proporcaoDuasAmostras' // Teste de proporção para duas amostras
  | 'quiQuadrado'           // Teste qui-quadrado de independência
  | 'anova'                 // ANOVA de um fator
  | 'mannWhitney'           // Teste de Mann-Whitney (não paramétrico)
  | 'wilcoxon'              // Teste de Wilcoxon (não paramétrico pareado)
  | 'kruskalWallis';        // Teste de Kruskal-Wallis (não paramétrico)

export type Hipoteses = {
  nula: string;
  alternativa: string;
  direcao: 'bilateral' | 'unilateralEsquerda' | 'unilateralDireita';
};

export interface TesteHipoteseInput {
  tipo: TesteTipo;
  
  // Para testes com uma amostra
  amostra1?: number[];
  valorReferencia?: number;      // μ₀ ou p₀
  
  // Para testes com duas amostras
  amostra2?: number[];
  
  // Para proporções
  sucessos1?: number;            // Número de sucessos na amostra 1
  sucessos2?: number;            // Número de sucessos na amostra 2
  n1?: number;                   // Tamanho da amostra 1
  n2?: number;                   // Tamanho da amostra 2
  
  // Para qui-quadrado (tabela de contingência)
  tabelaContingencia?: number[][]; // Matriz de frequências observadas
  
  // Para ANOVA
  grupos?: number[][];            // Lista de grupos para ANOVA
  
  // Parâmetros do teste
  nivelConfianca?: number;        // Padrão: 0.95 (95%)
  hipoteseAlternativa?: 'bilateral' | 'unilateralEsquerda' | 'unilateralDireita';
}

export interface EstatisticaTeste {
  valor: number;                  // Estatística do teste (Z, t, χ², F, etc.)
  gl: number;                     // Graus de liberdade
  gl2?: number;                   // Segundo grau de liberdade (para F)
  pValor: number;                 // P-valor
  valorCritico: number;           // Valor crítico para o nível de confiança
  intervaloConfianca?: [number, number]; // Intervalo de confiança
}

export interface TesteHipoteseResultado {
  tipo: TesteTipo;
  nomeTeste: string;
  descricao: string;
  
  // Hipóteses
  hipoteseNula: string;
  hipoteseAlternativa: string;
  direcao: string;
  
  // Estatísticas
  estatistica: EstatisticaTeste;
  
  // Decisão
  rejeitaH0: boolean;
  decisao: string;
  
  // Tamanho do efeito
  tamanhoEfeito?: number;
  interpretacaoTamanhoEfeito?: string;
  
  // Estatísticas descritivas
  media1?: number;
  media2?: number;
  desvio1?: number;
  desvio2?: number;
  proporcao1?: number;
  proporcao2?: number;
  tamanhoAmostra1?: number;
  tamanhoAmostra2?: number;
  
  // Poder do teste
  poder?: number;
  
  // Pressupostos
  pressupostosAtendidos: string[];
  pressupostosViolados: string[];
  
  // Interpretação completa
  interpretacao: string;
}