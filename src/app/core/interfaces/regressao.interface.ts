export interface RegressaoLinearResultado {
    // Coeficientes
    coeficienteAngular: number;      // β₁ (inclinação)
    intercepto: number;              // β₀ (intercepto)
    
    // Estatísticas da regressão
    rQuadrado: number;               // R²
    rQuadradoAjustado: number;       // R² ajustado
    correlacao: number;              // r (correlação de Pearson)
    
    // ANOVA da regressão
    sqRegressao: number;             // Soma de quadrados da regressão
    sqResiduo: number;               // Soma de quadrados dos resíduos
    sqTotal: number;                  // Soma de quadrados total
    
    glRegressao: number;              // Graus de liberdade da regressão (k)
    glResiduo: number;                // Graus de liberdade do resíduo (n-k-1)
    glTotal: number;                   // Graus de liberdade total (n-1)
    
    mqRegressao: number;              // Quadrado médio da regressão
    mqResiduo: number;                // Quadrado médio do resíduo
    
    fCalculado: number;                // Estatística F
    pValor: number;                    // P-valor do teste F
    
    // Erros padrão
    erroPadraoEstimativa: number;      // Erro padrão da estimativa
    erroPadraoCoeficiente: number;     // Erro padrão do coeficiente angular
    erroPadraoIntercepto: number;      // Erro padrão do intercepto
    
    // Testes t
    tCalculadoCoeficiente: number;     // Estatística t para o coeficiente
    tCalculadoIntercepto: number;      // Estatística t para o intercepto
    pValorCoeficiente: number;         // P-valor do coeficiente
    pValorIntercepto: number;          // P-valor do intercepto
    
    // Intervalos de confiança (95%)
    icCoeficienteInferior: number;     // Limite inferior do IC para coeficiente
    icCoeficienteSuperior: number;     // Limite superior do IC para coeficiente
    icInterceptoInferior: number;      // Limite inferior do IC para intercepto
    icInterceptoSuperior: number;      // Limite superior do IC para intercepto
    
    // Dados e predições
    x: number[];                        // Valores de X
    y: number[];                        // Valores de Y observados
    yEstimado: number[];                // Valores de Y estimados pela reta
    residuos: number[];                 // Resíduos (y - ŷ)
    
    // Equação da reta
    equacao: string;                    // Ex: "y = 2.5x + 10"
    
    // Interpretações
    forcaCorrelacao: string;            // "Forte", "Moderada", "Fraca"
    significancia: string;               // "Significativo (p < 0.05)" ou "Não significativo"
  }
  
  export interface RegressaoInput {
    x: number[];
    y: number[];
    nivelConfianca?: number;            // Padrão: 0.95 (95%)
  }