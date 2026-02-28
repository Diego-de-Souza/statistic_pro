export interface CorrelacaoResultado {
    // Coeficientes de correlação
    pearson: number;           // Correlação de Pearson (r)
    spearman: number;          // Correlação de Spearman (ρ)
    kendall: number;           // Correlação de Kendall (τ)
    
    // Força da correlação
    forcaPearson: string;      // "Forte", "Moderada", "Fraca", etc.
    forcaSpearman: string;
    forcaKendall: string;
    
    // Direção
    direcao: string;           // "Positiva" ou "Negativa"
    
    // Testes de significância
    pValorPearson: number;      // P-valor para Pearson
    pValorSpearman: number;     // P-valor para Spearman
    pValorKendall: number;      // P-valor para Kendall
    
    significanciaPearson: string;  // "Significativo (p < 0.05)" ou "Não significativo"
    significanciaSpearman: string;
    significanciaKendall: string;
    
    // Estatísticas descritivas
    n: number;                   // Número de pares
    mediaX: number;              // Média de X
    mediaY: number;              // Média de Y
    desvioX: number;             // Desvio padrão de X
    desvioY: number;             // Desvio padrão de Y
    
    // Matriz de covariância
    covariancia: number;         // Covariância entre X e Y
    
    // Coeficiente de determinação
    rQuadrado: number;           // R² = r²
    
    // Dados
    x: number[];                 // Valores de X
    y: number[];                 // Valores de Y
    
    // Interpretação
    interpretacao: string;       // Interpretação textual completa
  }
  
  export interface CorrelacaoInput {
    x: number[];
    y: number[];
    tipo?: 'pearson' | 'spearman' | 'kendall' | 'todos';  // Padrão: 'todos'
  }