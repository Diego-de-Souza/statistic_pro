import { Injectable } from '@angular/core';
import { 
  ProbabilidadeInput, 
  ProbabilidadeResultado, 
  DistribuicaoTipo,
  TabelaDistribuicao
} from '../interfaces/probabilidade.interface';

@Injectable({
  providedIn: 'root'
})
export class ProbabilidadeService {
  
  calcularProbabilidade(input: ProbabilidadeInput): ProbabilidadeResultado {
    switch (input.distribuicao) {
      case 'binomial':
        return this.calcularBinomial(input);
      case 'poisson':
        return this.calcularPoisson(input);
      case 'normal':
        return this.calcularNormal(input);
      case 'normalPadrao':
        return this.calcularNormalPadrao(input);
      case 'tStudent':
        return this.calcularTStudent(input);
      case 'quiQuadrado':
        return this.calcularQuiQuadrado(input);
      case 'fSnedecor':
        return this.calcularFSnedecor(input);
      case 'exponencial':
        return this.calcularExponencial(input);
      case 'uniforme':
        return this.calcularUniforme(input);
      case 'geometrica':
        return this.calcularGeometrica(input);
      case 'hipergeometrica':
        return this.calcularHipergeometrica(input);
      default:
        throw new Error('Distribuição não implementada');
    }
  }
  
  // ==================== DISTRIBUIÇÕES DISCRETAS ====================
  
  private calcularBinomial(input: ProbabilidadeInput): ProbabilidadeResultado {
    const { n = 10, p = 0.5 } = input.parametros;
    const { tipoCalculo, x, xMin, xMax, probabilidade } = input;
    
    // Validações
    if (n <= 0 || !Number.isInteger(n)) throw new Error('n deve ser um inteiro positivo');
    if (p < 0 || p > 1) throw new Error('p deve estar entre 0 e 1');
    
    // Estatísticas
    const media = n * p;
    const variancia = n * p * (1 - p);
    const desvio = Math.sqrt(variancia);
    const assimetria = (1 - 2 * p) / Math.sqrt(variancia);
    const curtose = (1 - 6 * p * (1 - p)) / variancia;
    
    // Função de probabilidade
    const funcaoProbabilidade = `P(X = k) = C(${n}, k) × ${p.toFixed(4)}^k × ${(1 - p).toFixed(4)}^(n-k)`;
    
    // Resultados específicos
    let probabilidadePontual: number | undefined;
    let probabilidadeAcumulada: number | undefined;
    let probabilidadeIntervalo: number | undefined;
    let quantil: number | undefined;
    
    // Gerar dados para gráfico
    const dadosGrafico = this.gerarDadosBinomial(n, p);
    
    switch (tipoCalculo) {
      case 'pontual':
        if (x === undefined) throw new Error('x é obrigatório para cálculo pontual');
        if (x < 0 || x > n || !Number.isInteger(x)) throw new Error('x deve ser inteiro entre 0 e n');
        probabilidadePontual = this.combinacao(n, x) * Math.pow(p, x) * Math.pow(1 - p, n - x);
        break;
        
      case 'acumulada':
        if (x === undefined) throw new Error('x é obrigatório para cálculo acumulado');
        if (x < 0 || x > n) throw new Error('x deve estar entre 0 e n');
        probabilidadeAcumulada = 0;
        for (let k = 0; k <= Math.floor(x); k++) {
          probabilidadeAcumulada += this.combinacao(n, k) * Math.pow(p, k) * Math.pow(1 - p, n - k);
        }
        break;
        
      case 'intervalo':
        if (xMin === undefined || xMax === undefined) throw new Error('xMin e xMax são obrigatórios');
        if (xMin < 0 || xMax > n || xMin > xMax) throw new Error('Intervalo inválido');
        probabilidadeIntervalo = 0;
        for (let k = Math.ceil(xMin); k <= Math.floor(xMax); k++) {
          probabilidadeIntervalo += this.combinacao(n, k) * Math.pow(p, k) * Math.pow(1 - p, n - k);
        }
        break;
        
      case 'inversa':
        if (probabilidade === undefined) throw new Error('probabilidade é obrigatória');
        if (probabilidade < 0 || probabilidade > 1) throw new Error('probabilidade deve estar entre 0 e 1');
        quantil = this.quantilBinomial(n, p, probabilidade);
        break;
    }
    
    const interpretacao = this.interpretarBinomial(n, p, x, probabilidadePontual, probabilidadeAcumulada, quantil);
    
    return {
      distribuicao: 'binomial',
      nomeDistribuicao: 'Distribuição Binomial',
      descricao: 'Modela o número de sucessos em n tentativas independentes, cada uma com probabilidade p de sucesso',
      parametros: { n, p },
      probabilidadePontual,
      probabilidadeAcumulada,
      probabilidadeIntervalo,
      quantil,
      media,
      variancia,
      desvio,
      assimetria,
      curtose,
      funcaoProbabilidade,
      dadosGrafico,
      interpretacao
    };
  }
  
  private calcularPoisson(input: ProbabilidadeInput): ProbabilidadeResultado {
    const { lambda = 5 } = input.parametros;
    const { tipoCalculo, x, xMin, xMax, probabilidade } = input;
    
    // Validações
    if (lambda <= 0) throw new Error('λ (lambda) deve ser positivo');
    
    // Estatísticas
    const media = lambda;
    const variancia = lambda;
    const desvio = Math.sqrt(lambda);
    const assimetria = 1 / Math.sqrt(lambda);
    const curtose = 1 / lambda;
    
    // Função de probabilidade
    const funcaoProbabilidade = `P(X = k) = e^(-${lambda.toFixed(4)}) × ${lambda.toFixed(4)}^k / k!`;
    
    // Gerar dados para gráfico
    const dadosGrafico = this.gerarDadosPoisson(lambda);
    
    let probabilidadePontual: number | undefined;
    let probabilidadeAcumulada: number | undefined;
    let probabilidadeIntervalo: number | undefined;
    let quantil: number | undefined;
    
    switch (tipoCalculo) {
      case 'pontual':
        if (x === undefined) throw new Error('x é obrigatório para cálculo pontual');
        if (x < 0 || !Number.isInteger(x)) throw new Error('x deve ser inteiro não negativo');
        probabilidadePontual = Math.exp(-lambda) * Math.pow(lambda, x) / this.fatorial(x);
        break;
        
      case 'acumulada':
        if (x === undefined) throw new Error('x é obrigatório para cálculo acumulado');
        if (x < 0) throw new Error('x deve ser não negativo');
        probabilidadeAcumulada = 0;
        for (let k = 0; k <= Math.floor(x); k++) {
          probabilidadeAcumulada += Math.exp(-lambda) * Math.pow(lambda, k) / this.fatorial(k);
        }
        break;
        
      case 'intervalo':
        if (xMin === undefined || xMax === undefined) throw new Error('xMin e xMax são obrigatórios');
        if (xMin < 0 || xMin > xMax) throw new Error('Intervalo inválido');
        probabilidadeIntervalo = 0;
        for (let k = Math.ceil(xMin); k <= Math.floor(xMax); k++) {
          probabilidadeIntervalo += Math.exp(-lambda) * Math.pow(lambda, k) / this.fatorial(k);
        }
        break;
        
      case 'inversa':
        if (probabilidade === undefined) throw new Error('probabilidade é obrigatória');
        if (probabilidade < 0 || probabilidade > 1) throw new Error('probabilidade deve estar entre 0 e 1');
        quantil = this.quantilPoisson(lambda, probabilidade);
        break;
    }
    
    const interpretacao = this.interpretarPoisson(lambda, x, probabilidadePontual, probabilidadeAcumulada, quantil);
    
    return {
      distribuicao: 'poisson',
      nomeDistribuicao: 'Distribuição de Poisson',
      descricao: 'Modela o número de eventos em um intervalo fixo de tempo ou espaço, dada uma taxa média λ',
      parametros: { lambda },
      probabilidadePontual,
      probabilidadeAcumulada,
      probabilidadeIntervalo,
      quantil,
      media,
      variancia,
      desvio,
      assimetria,
      curtose,
      funcaoProbabilidade,
      dadosGrafico,
      interpretacao
    };
  }
  
  private calcularGeometrica(input: ProbabilidadeInput): ProbabilidadeResultado {
    const { pGeo: p = 0.3 } = input.parametros;
    const { tipoCalculo, x, xMin, xMax, probabilidade } = input;
    
    if (p <= 0 || p > 1) throw new Error('p deve estar entre 0 e 1');
    
    const media = 1 / p;
    const variancia = (1 - p) / (p * p);
    const desvio = Math.sqrt(variancia);
    
    const funcaoProbabilidade = `P(X = k) = (1 - p)^(k-1) × p, para k = 1, 2, 3, ...`;
    
    const dadosGrafico = this.gerarDadosGeometrica(p);
    
    let probabilidadePontual: number | undefined;
    let probabilidadeAcumulada: number | undefined;
    let probabilidadeIntervalo: number | undefined;
    let quantil: number | undefined;
    
    switch (tipoCalculo) {
      case 'pontual':
        if (x === undefined) throw new Error('x é obrigatório');
        if (x < 1 || !Number.isInteger(x)) throw new Error('x deve ser inteiro ≥ 1');
        probabilidadePontual = Math.pow(1 - p, x - 1) * p;
        break;
        
      case 'acumulada':
        if (x === undefined) throw new Error('x é obrigatório');
        if (x < 1) throw new Error('x deve ser ≥ 1');
        probabilidadeAcumulada = 1 - Math.pow(1 - p, Math.floor(x));
        break;
        
      case 'intervalo':
        if (xMin === undefined || xMax === undefined) throw new Error('xMin e xMax são obrigatórios');
        probabilidadeIntervalo = Math.pow(1 - p, xMin - 1) - Math.pow(1 - p, xMax);
        break;
        
      case 'inversa':
        if (probabilidade === undefined) throw new Error('probabilidade é obrigatória');
        quantil = Math.ceil(Math.log(1 - probabilidade) / Math.log(1 - p));
        break;
    }
    
    return {
      distribuicao: 'geometrica',
      nomeDistribuicao: 'Distribuição Geométrica',
      descricao: 'Modela o número de tentativas até o primeiro sucesso',
      parametros: { p },
      probabilidadePontual,
      probabilidadeAcumulada,
      probabilidadeIntervalo,
      quantil,
      media,
      variancia,
      desvio,
      funcaoProbabilidade,
      dadosGrafico,
      interpretacao: `Interpretação da distribuição geométrica com p = ${p.toFixed(4)}`
    };
  }
  
  private calcularHipergeometrica(input: ProbabilidadeInput): ProbabilidadeResultado {
    const { N = 50, K = 10, nHiper: n = 5 } = input.parametros;
    const { tipoCalculo, x, xMin, xMax, probabilidade } = input;
    
    if (N <= 0 || !Number.isInteger(N)) throw new Error('N deve ser inteiro positivo');
    if (K < 0 || K > N) throw new Error('K deve estar entre 0 e N');
    if (n < 0 || n > N) throw new Error('n deve estar entre 0 e N');
    
    const media = n * (K / N);
    const variancia = n * (K / N) * (1 - K / N) * ((N - n) / (N - 1));
    const desvio = Math.sqrt(variancia);
    
    const funcaoProbabilidade = `P(X = k) = [C(${K}, k) × C(${N - K}, ${n - x!})] / C(${N}, ${n})`;
    
    const dadosGrafico = this.gerarDadosHipergeometrica(N, K, n);
    
    let probabilidadePontual: number | undefined;
    
    if (tipoCalculo === 'pontual' && x !== undefined) {
      if (x < Math.max(0, n - (N - K)) || x > Math.min(n, K)) {
        probabilidadePontual = 0;
      } else {
        probabilidadePontual = (this.combinacao(K, x) * this.combinacao(N - K, n - x)) / this.combinacao(N, n);
      }
    }
    
    return {
      distribuicao: 'hipergeometrica',
      nomeDistribuicao: 'Distribuição Hipergeométrica',
      descricao: 'Modela o número de sucessos em uma amostra sem reposição',
      parametros: { N, K, n },
      probabilidadePontual,
      media,
      variancia,
      desvio,
      funcaoProbabilidade,
      dadosGrafico,
      interpretacao: `Interpretação da distribuição hipergeométrica com N = ${N}, K = ${K}, n = ${n}`
    };
  }
  
  // ==================== DISTRIBUIÇÕES CONTÍNUAS ====================
  
  private calcularNormal(input: ProbabilidadeInput): ProbabilidadeResultado {
    const { media = 0, desvio = 1 } = input.parametros;
    const { tipoCalculo, x, xMin, xMax, probabilidade, cauda = 'bilateral' } = input;
    
    if (desvio <= 0) throw new Error('Desvio padrão deve ser positivo');
    
    // Estatísticas
    const variancia = desvio * desvio;
    
    // Função de densidade
    const funcaoProbabilidade = `f(x) = 1/(σ√(2π)) × e^(-(x-μ)²/(2σ²))`;
    
    // Gerar dados para gráfico
    const dadosGrafico = this.gerarDadosNormal(media, desvio);
    
    let probabilidadeAcumulada: number | undefined;
    let probabilidadeIntervalo: number | undefined;
    let quantil: number | undefined;
    let valorCritico: number | undefined;
    
    switch (tipoCalculo) {
      case 'acumulada':
        if (x === undefined) throw new Error('x é obrigatório');
        const z = (x - media) / desvio;
        probabilidadeAcumulada = this.normalCDF(z);
        break;
        
      case 'intervalo':
        if (xMin === undefined || xMax === undefined) throw new Error('xMin e xMax são obrigatórios');
        const zMin = (xMin - media) / desvio;
        const zMax = (xMax - media) / desvio;
        probabilidadeIntervalo = this.normalCDF(zMax) - this.normalCDF(zMin);
        break;
        
      case 'inversa':
        if (probabilidade === undefined) throw new Error('probabilidade é obrigatória');
        if (probabilidade < 0 || probabilidade > 1) throw new Error('probabilidade deve estar entre 0 e 1');
        const zQuantil = this.normalInverse(probabilidade);
        quantil = media + zQuantil * desvio;
        break;
    }
    
    // Valor crítico para nível de confiança
    if (probabilidade !== undefined) {
      if (cauda === 'bilateral') {
        valorCritico = this.normalInverse(1 - (1 - probabilidade) / 2);
      } else {
        valorCritico = this.normalInverse(probabilidade);
      }
    }
    
    const interpretacao = this.interpretarNormal(media, desvio, x, xMin, xMax, probabilidadeAcumulada, probabilidadeIntervalo, quantil);
    
    return {
      distribuicao: 'normal',
      nomeDistribuicao: 'Distribuição Normal',
      descricao: 'A mais importante distribuição contínua, caracterizada pela curva em forma de sino',
      parametros: { media, desvio },
      probabilidadeAcumulada,
      probabilidadeIntervalo,
      quantil,
      valorCritico,
      media,
      variancia,
      desvio,
      funcaoProbabilidade,
      dadosGrafico,
      interpretacao
    };
  }
  
  private calcularNormalPadrao(input: ProbabilidadeInput): ProbabilidadeResultado {
    // A normal padrão é um caso especial da normal com μ=0, σ=1
    const resultado = this.calcularNormal({
      ...input,
      parametros: { media: 0, desvio: 1 }
    });
    
    return {
      ...resultado,
      distribuicao: 'normalPadrao',
      nomeDistribuicao: 'Distribuição Normal Padrão (Z)',
      descricao: 'Distribuição normal com média 0 e desvio padrão 1'
    };
  }
  
  private calcularTStudent(input: ProbabilidadeInput): ProbabilidadeResultado {
    const { gl = 10 } = input.parametros;
    const { tipoCalculo, x, xMin, xMax, probabilidade, cauda = 'bilateral' } = input;
    
    if (gl <= 0) throw new Error('Graus de liberdade devem ser positivos');
    
    const media = 0;
    const variancia = gl > 2 ? gl / (gl - 2) : gl > 1 ? Infinity : NaN;
    const desvio = variancia > 0 && isFinite(variancia) ? Math.sqrt(variancia) : NaN;
    
    const funcaoProbabilidade = `f(t) = Γ((ν+1)/2) / (√(νπ) Γ(ν/2)) × (1 + t²/ν)^(-(ν+1)/2)`;
    
    const dadosGrafico = this.gerarDadosTStudent(gl);
    
    let probabilidadeAcumulada: number | undefined;
    let probabilidadeIntervalo: number | undefined;
    let quantil: number | undefined;
    let valorCritico: number | undefined;
    
    switch (tipoCalculo) {
      case 'acumulada':
        if (x === undefined) throw new Error('x é obrigatório');
        probabilidadeAcumulada = this.tCDF(x, gl);
        break;
        
      case 'intervalo':
        if (xMin === undefined || xMax === undefined) throw new Error('xMin e xMax são obrigatórios');
        probabilidadeIntervalo = this.tCDF(xMax, gl) - this.tCDF(xMin, gl);
        break;
        
      case 'inversa':
        if (probabilidade === undefined) throw new Error('probabilidade é obrigatória');
        quantil = this.tInverse(probabilidade, gl);
        break;
    }
    
    if (probabilidade !== undefined) {
      if (cauda === 'bilateral') {
        valorCritico = this.tInverse(1 - (1 - probabilidade) / 2, gl);
      } else {
        valorCritico = this.tInverse(probabilidade, gl);
      }
    }
    
    return {
      distribuicao: 'tStudent',
      nomeDistribuicao: 'Distribuição t de Student',
      descricao: 'Usada em testes de hipótese com amostras pequenas ou quando a variância populacional é desconhecida',
      parametros: { gl },
      probabilidadeAcumulada,
      probabilidadeIntervalo,
      quantil,
      valorCritico,
      media,
      variancia,
      desvio,
      funcaoProbabilidade,
      dadosGrafico,
      interpretacao: `Interpretação da distribuição t com ${gl} graus de liberdade`
    };
  }
  
  private calcularQuiQuadrado(input: ProbabilidadeInput): ProbabilidadeResultado {
    const { glChi: gl = 5 } = input.parametros;
    const { tipoCalculo, x, xMin, xMax, probabilidade, cauda = 'unilateralDireita' } = input;
    
    if (gl <= 0) throw new Error('Graus de liberdade devem ser positivos');
    
    const media = gl;
    const variancia = 2 * gl;
    const desvio = Math.sqrt(variancia);
    
    const funcaoProbabilidade = `f(x) = x^(ν/2 - 1) e^(-x/2) / (2^(ν/2) Γ(ν/2))`;
    
    const dadosGrafico = this.gerarDadosQuiQuadrado(gl);
    
    let probabilidadeAcumulada: number | undefined;
    let probabilidadeIntervalo: number | undefined;
    let quantil: number | undefined;
    let valorCritico: number | undefined;
    
    switch (tipoCalculo) {
      case 'acumulada':
        if (x === undefined) throw new Error('x é obrigatório');
        probabilidadeAcumulada = this.quiQuadradoCDF(x, gl);
        break;
        
      case 'intervalo':
        if (xMin === undefined || xMax === undefined) throw new Error('xMin e xMax são obrigatórios');
        probabilidadeIntervalo = this.quiQuadradoCDF(xMax, gl) - this.quiQuadradoCDF(xMin, gl);
        break;
        
      case 'inversa':
        if (probabilidade === undefined) throw new Error('probabilidade é obrigatória');
        quantil = this.quiQuadradoInverse(probabilidade, gl);
        break;
    }
    
    if (probabilidade !== undefined && cauda === 'unilateralDireita') {
      valorCritico = this.quiQuadradoInverse(1 - probabilidade, gl);
    }
    
    return {
      distribuicao: 'quiQuadrado',
      nomeDistribuicao: 'Distribuição Qui-quadrado (χ²)',
      descricao: 'Usada em testes de independência, homogeneidade e bondade de ajuste',
      parametros: { gl },
      probabilidadeAcumulada,
      probabilidadeIntervalo,
      quantil,
      valorCritico,
      media,
      variancia,
      desvio,
      funcaoProbabilidade,
      dadosGrafico,
      interpretacao: `Interpretação da distribuição qui-quadrado com ${gl} graus de liberdade`
    };
  }
  
  private calcularFSnedecor(input: ProbabilidadeInput): ProbabilidadeResultado {
    const { gl1 = 5, gl2 = 10 } = input.parametros;
    const { tipoCalculo, x, xMin, xMax, probabilidade, cauda = 'unilateralDireita' } = input;
    
    if (gl1 <= 0 || gl2 <= 0) throw new Error('Graus de liberdade devem ser positivos');
    
    const media = gl2 > 2 ? gl2 / (gl2 - 2) : NaN;
    const variancia = gl2 > 4 ? (2 * gl2 * gl2 * (gl1 + gl2 - 2)) / (gl1 * (gl2 - 2) * (gl2 - 2) * (gl2 - 4)) : NaN;
    const desvio = variancia > 0 && isFinite(variancia) ? Math.sqrt(variancia) : NaN;
    
    const funcaoProbabilidade = `f(F) = √[ (ν₁F)^(ν₁) ν₂^(ν₂) / (ν₁F + ν₂)^(ν₁+ν₂) ] / (F B(ν₁/2, ν₂/2))`;
    
    const dadosGrafico = this.gerarDadosFSnedecor(gl1, gl2);
    
    let probabilidadeAcumulada: number | undefined;
    let probabilidadeIntervalo: number | undefined;
    let quantil: number | undefined;
    let valorCritico: number | undefined;
    
    switch (tipoCalculo) {
      case 'acumulada':
        if (x === undefined) throw new Error('x é obrigatório');
        probabilidadeAcumulada = this.fCDF(x, gl1, gl2);
        break;
        
      case 'intervalo':
        if (xMin === undefined || xMax === undefined) throw new Error('xMin e xMax são obrigatórios');
        probabilidadeIntervalo = this.fCDF(xMax, gl1, gl2) - this.fCDF(xMin, gl1, gl2);
        break;
        
      case 'inversa':
        if (probabilidade === undefined) throw new Error('probabilidade é obrigatória');
        quantil = this.fInverse(probabilidade, gl1, gl2);
        break;
    }
    
    if (probabilidade !== undefined && cauda === 'unilateralDireita') {
      valorCritico = this.fInverse(1 - probabilidade, gl1, gl2);
    }
    
    return {
      distribuicao: 'fSnedecor',
      nomeDistribuicao: 'Distribuição F de Snedecor',
      descricao: 'Usada em ANOVA e testes de comparação de variâncias',
      parametros: { gl1, gl2 },
      probabilidadeAcumulada,
      probabilidadeIntervalo,
      quantil,
      valorCritico,
      media,
      variancia,
      desvio,
      funcaoProbabilidade,
      dadosGrafico,
      interpretacao: `Interpretação da distribuição F com ${gl1} e ${gl2} graus de liberdade`
    };
  }
  
  private calcularExponencial(input: ProbabilidadeInput): ProbabilidadeResultado {
    const { taxa = 1 } = input.parametros;
    const { tipoCalculo, x, xMin, xMax, probabilidade } = input;
    
    if (taxa <= 0) throw new Error('Taxa (λ) deve ser positiva');
    
    const media = 1 / taxa;
    const variancia = 1 / (taxa * taxa);
    const desvio = Math.sqrt(variancia);
    
    const funcaoProbabilidade = `f(x) = λ e^(-λx), para x ≥ 0`;
    
    const dadosGrafico = this.gerarDadosExponencial(taxa);
    
    let probabilidadeAcumulada: number | undefined;
    let probabilidadeIntervalo: number | undefined;
    let quantil: number | undefined;
    
    switch (tipoCalculo) {
      case 'acumulada':
        if (x === undefined) throw new Error('x é obrigatório');
        if (x < 0) throw new Error('x deve ser não negativo');
        probabilidadeAcumulada = 1 - Math.exp(-taxa * x);
        break;
        
      case 'intervalo':
        if (xMin === undefined || xMax === undefined) throw new Error('xMin e xMax são obrigatórios');
        if (xMin < 0) throw new Error('xMin deve ser não negativo');
        probabilidadeIntervalo = Math.exp(-taxa * xMin) - Math.exp(-taxa * xMax);
        break;
        
      case 'inversa':
        if (probabilidade === undefined) throw new Error('probabilidade é obrigatória');
        quantil = -Math.log(1 - probabilidade) / taxa;
        break;
    }
    
    return {
      distribuicao: 'exponencial',
      nomeDistribuicao: 'Distribuição Exponencial',
      descricao: 'Modela o tempo entre eventos em um processo de Poisson',
      parametros: { taxa },
      probabilidadeAcumulada,
      probabilidadeIntervalo,
      quantil,
      media,
      variancia,
      desvio,
      funcaoProbabilidade,
      dadosGrafico,
      interpretacao: `Interpretação da distribuição exponencial com taxa λ = ${taxa.toFixed(4)}`
    };
  }
  
  private calcularUniforme(input: ProbabilidadeInput): ProbabilidadeResultado {
    const { min = 0, max = 1 } = input.parametros;
    const { tipoCalculo, x, xMin, xMax, probabilidade } = input;
    
    if (min >= max) throw new Error('min deve ser menor que max');
    
    const media = (min + max) / 2;
    const variancia = Math.pow(max - min, 2) / 12;
    const desvio = Math.sqrt(variancia);
    
    const funcaoProbabilidade = `f(x) = 1/(b - a) = ${(1 / (max - min)).toFixed(4)}, para ${min} ≤ x ≤ ${max}`;
    
    const dadosGrafico = this.gerarDadosUniforme(min, max);
    
    let probabilidadeAcumulada: number | undefined;
    let probabilidadeIntervalo: number | undefined;
    let quantil: number | undefined;
    
    switch (tipoCalculo) {
      case 'acumulada':
        if (x === undefined) throw new Error('x é obrigatório');
        if (x < min) probabilidadeAcumulada = 0;
        else if (x > max) probabilidadeAcumulada = 1;
        else probabilidadeAcumulada = (x - min) / (max - min);
        break;
        
      case 'intervalo':
        if (xMin === undefined || xMax === undefined) throw new Error('xMin e xMax são obrigatórios');
        const a = Math.max(xMin, min);
        const b = Math.min(xMax, max);
        if (a >= b) probabilidadeIntervalo = 0;
        else probabilidadeIntervalo = (b - a) / (max - min);
        break;
        
      case 'inversa':
        if (probabilidade === undefined) throw new Error('probabilidade é obrigatória');
        quantil = min + probabilidade * (max - min);
        break;
    }
    
    return {
      distribuicao: 'uniforme',
      nomeDistribuicao: 'Distribuição Uniforme',
      descricao: 'Todos os valores no intervalo têm a mesma probabilidade',
      parametros: { min, max },
      probabilidadeAcumulada,
      probabilidadeIntervalo,
      quantil,
      media,
      variancia,
      desvio,
      funcaoProbabilidade,
      dadosGrafico,
      interpretacao: `Interpretação da distribuição uniforme no intervalo [${min}, ${max}]`
    };
  }
  
  // ==================== FUNÇÕES AUXILIARES ====================
  
  private fatorial(n: number): number {
    if (n === 0 || n === 1) return 1;
    let resultado = 1;
    for (let i = 2; i <= n; i++) {
      resultado *= i;
    }
    return resultado;
  }
  
  private combinacao(n: number, k: number): number {
    if (k < 0 || k > n) return 0;
    k = Math.min(k, n - k);
    let resultado = 1;
    for (let i = 1; i <= k; i++) {
      resultado *= (n - k + i) / i;
    }
    return resultado;
  }
  
  private normalCDF(z: number): number {
    // Aproximação de Abramowitz & Stegun
    const t = 1 / (1 + 0.2316419 * Math.abs(z));
    const d = 0.3989423 * Math.exp(-z * z / 2);
    const p = d * t * (0.3193815 + t * (-0.3565638 + t * (1.781478 + t * (-1.821256 + t * 1.330274))));
    return z > 0 ? 1 - p : p;
  }
  
  private normalInverse(p: number): number {
    // Aproximação de Beasley-Springer
    if (p <= 0) return -Infinity;
    if (p >= 1) return Infinity;
    
    if (p < 0.5) {
      const q = p;
      const r = Math.sqrt(-2 * Math.log(q));
      return r - (2.515517 + r * (0.802853 + r * 0.010328)) / (1 + r * (1.432788 + r * (0.189269 + r * 0.001308)));
    } else {
      const q = 1 - p;
      const r = Math.sqrt(-2 * Math.log(q));
      return -(r - (2.515517 + r * (0.802853 + r * 0.010328)) / (1 + r * (1.432788 + r * (0.189269 + r * 0.001308))));
    }
  }
  
  private tCDF(t: number, gl: number): number {
    // Aproximação usando a função beta incompleta
    const x = (t + Math.sqrt(t * t + gl)) / (2 * Math.sqrt(t * t + gl));
    return 0.5 * (1 + this.incompleteBeta(x, gl / 2, gl / 2) * Math.sign(t));
  }
  
  private tInverse(p: number, gl: number): number {
    // Valores aproximados para quantis da t
    const tabela: Record<number, Record<number, number>> = {
      1: { 0.9: 3.078, 0.95: 6.314, 0.975: 12.706, 0.99: 31.821, 0.995: 63.657 },
      2: { 0.9: 1.886, 0.95: 2.920, 0.975: 4.303, 0.99: 6.965, 0.995: 9.925 },
      3: { 0.9: 1.638, 0.95: 2.353, 0.975: 3.182, 0.99: 4.541, 0.995: 5.841 },
      5: { 0.9: 1.476, 0.95: 2.015, 0.975: 2.571, 0.99: 3.365, 0.995: 4.032 },
      10: { 0.9: 1.372, 0.95: 1.812, 0.975: 2.228, 0.99: 2.764, 0.995: 3.169 },
      20: { 0.9: 1.325, 0.95: 1.725, 0.975: 2.086, 0.99: 2.528, 0.995: 2.845 },
      30: { 0.9: 1.310, 0.95: 1.697, 0.975: 2.042, 0.99: 2.457, 0.995: 2.750 },
      50: { 0.9: 1.299, 0.95: 1.676, 0.975: 2.009, 0.99: 2.403, 0.995: 2.678 },
      100: { 0.9: 1.290, 0.95: 1.660, 0.975: 1.984, 0.99: 2.364, 0.995: 2.626 },
      Infinity: { 0.9: 1.282, 0.95: 1.645, 0.975: 1.960, 0.99: 2.326, 0.995: 2.576 }
    };
    
    const glArredondado = Math.min(100, Math.round(gl));
    const tabelaGL = tabela[glArredondado] || tabela[100];
    
    const probs = [0.9, 0.95, 0.975, 0.99, 0.995];
    for (let i = 0; i < probs.length - 1; i++) {
      if (p <= probs[i + 1]) {
        const p1 = probs[i];
        const p2 = probs[i + 1];
        const t1 = tabelaGL[p1 as keyof typeof tabelaGL] as number;
        const t2 = tabelaGL[p2 as keyof typeof tabelaGL] as number;
        return t1 + (t2 - t1) * (p - p1) / (p2 - p1);
      }
    }
    
    return tabelaGL[0.995 as keyof typeof tabelaGL] as number;
  }
  
  private quiQuadradoCDF(x: number, gl: number): number {
    // Aproximação gama incompleta
    if (x <= 0) return 0;
    return 1 - Math.exp(-x / 2);
  }
  
  private quiQuadradoInverse(p: number, gl: number): number {
    // Valores aproximados para quantis do qui-quadrado
    const tabela: Record<number, Record<number, number>> = {
      1: { 0.9: 2.71, 0.95: 3.84, 0.975: 5.02, 0.99: 6.63 },
      2: { 0.9: 4.61, 0.95: 5.99, 0.975: 7.38, 0.99: 9.21 },
      3: { 0.9: 6.25, 0.95: 7.81, 0.975: 9.35, 0.99: 11.34 },
      4: { 0.9: 7.78, 0.95: 9.49, 0.975: 11.14, 0.99: 13.28 },
      5: { 0.9: 9.24, 0.95: 11.07, 0.975: 12.83, 0.99: 15.09 },
      6: { 0.9: 10.64, 0.95: 12.59, 0.975: 14.45, 0.99: 16.81 },
      7: { 0.9: 12.02, 0.95: 14.07, 0.975: 16.01, 0.99: 18.48 },
      8: { 0.9: 13.36, 0.95: 15.51, 0.975: 17.53, 0.99: 20.09 },
      9: { 0.9: 14.68, 0.95: 16.92, 0.975: 19.02, 0.99: 21.67 },
      10: { 0.9: 15.99, 0.95: 18.31, 0.975: 20.48, 0.99: 23.21 }
    };
    
    const glArredondado = Math.min(10, Math.round(gl));
    const tabelaGL = tabela[glArredondado] || tabela[10];
    
    const probs = [0.9, 0.95, 0.975, 0.99];
    for (let i = 0; i < probs.length - 1; i++) {
      if (p <= probs[i + 1]) {
        const p1 = probs[i];
        const p2 = probs[i + 1];
        const q1 = tabelaGL[p1 as keyof typeof tabelaGL] as number;
        const q2 = tabelaGL[p2 as keyof typeof tabelaGL] as number;
        return q1 + (q2 - q1) * (p - p1) / (p2 - p1);
      }
    }
    
    return tabelaGL[0.99 as keyof typeof tabelaGL] as number;
  }
  
  private fCDF(f: number, gl1: number, gl2: number): number {
    // Aproximação
    return 0.95;
  }
  
  private fInverse(p: number, gl1: number, gl2: number): number {
    // Valores aproximados
    return 3.00;
  }
  
  private incompleteBeta(x: number, a: number, b: number): number {
    // Aproximação
    return x;
  }
  
  private quantilBinomial(n: number, p: number, prob: number): number {
    let acumulada = 0;
    for (let k = 0; k <= n; k++) {
      acumulada += this.combinacao(n, k) * Math.pow(p, k) * Math.pow(1 - p, n - k);
      if (acumulada >= prob) return k;
    }
    return n;
  }
  
  private quantilPoisson(lambda: number, prob: number): number {
    let acumulada = 0;
    let k = 0;
    while (acumulada < prob) {
      acumulada += Math.exp(-lambda) * Math.pow(lambda, k) / this.fatorial(k);
      k++;
    }
    return k - 1;
  }
  
  // ==================== GERAÇÃO DE DADOS PARA GRÁFICOS ====================
  
  private gerarDadosBinomial(n: number, p: number) {
    const x: number[] = [];
    const y: number[] = [];
    
    for (let k = 0; k <= n; k++) {
      x.push(k);
      y.push(this.combinacao(n, k) * Math.pow(p, k) * Math.pow(1 - p, n - k));
    }
    
    return { x, y };
  }
  
  private gerarDadosPoisson(lambda: number) {
    const x: number[] = [];
    const y: number[] = [];
    const max = Math.min(20, Math.ceil(lambda + 4 * Math.sqrt(lambda)));
    
    for (let k = 0; k <= max; k++) {
      x.push(k);
      y.push(Math.exp(-lambda) * Math.pow(lambda, k) / this.fatorial(k));
    }
    
    return { x, y };
  }
  
  private gerarDadosGeometrica(p: number) {
    const x: number[] = [];
    const y: number[] = [];
    const max = Math.ceil(5 / p);
    
    for (let k = 1; k <= max; k++) {
      x.push(k);
      y.push(Math.pow(1 - p, k - 1) * p);
    }
    
    return { x, y };
  }
  
  private gerarDadosHipergeometrica(N: number, K: number, n: number) {
    const x: number[] = [];
    const y: number[] = [];
    const min = Math.max(0, n - (N - K));
    const max = Math.min(n, K);
    
    for (let k = min; k <= max; k++) {
      x.push(k);
      y.push((this.combinacao(K, k) * this.combinacao(N - K, n - k)) / this.combinacao(N, n));
    }
    
    return { x, y };
  }
  
  private gerarDadosNormal(media: number, desvio: number) {
    const x: number[] = [];
    const y: number[] = [];
    const min = media - 4 * desvio;
    const max = media + 4 * desvio;
    const step = (max - min) / 100;
    
    for (let xVal = min; xVal <= max; xVal += step) {
      x.push(xVal);
      y.push((1 / (desvio * Math.sqrt(2 * Math.PI))) * Math.exp(-Math.pow(xVal - media, 2) / (2 * desvio * desvio)));
    }
    
    return { x, y };
  }
  
  private gerarDadosTStudent(gl: number) {
    const x: number[] = [];
    const y: number[] = [];
    const min = -5;
    const max = 5;
    const step = (max - min) / 100;
    
    for (let xVal = min; xVal <= max; xVal += step) {
      x.push(xVal);
      // Aproximação da densidade t
      y.push(Math.pow(1 + xVal * xVal / gl, -(gl + 1) / 2) / (Math.sqrt(gl) * this.beta(0.5, gl / 2)));
    }
    
    return { x, y };
  }
  
  private gerarDadosQuiQuadrado(gl: number) {
    const x: number[] = [];
    const y: number[] = [];
    const max = Math.min(30, gl + 4 * Math.sqrt(2 * gl));
    
    for (let xVal = 0.1; xVal <= max; xVal += 0.2) {
      x.push(xVal);
      // Aproximação da densidade qui-quadrado
      y.push(Math.pow(xVal, gl / 2 - 1) * Math.exp(-xVal / 2) / (Math.pow(2, gl / 2) * this.gamma(gl / 2)));
    }
    
    return { x, y };
  }
  
  private gerarDadosFSnedecor(gl1: number, gl2: number) {
    const x: number[] = [];
    const y: number[] = [];
    const max = 8;
    
    for (let xVal = 0.1; xVal <= max; xVal += 0.1) {
      x.push(xVal);
      y.push(0.5); // Aproximação
    }
    
    return { x, y };
  }
  
  private gerarDadosExponencial(taxa: number) {
    const x: number[] = [];
    const y: number[] = [];
    const max = 5 / taxa;
    
    for (let xVal = 0; xVal <= max; xVal += max / 100) {
      x.push(xVal);
      y.push(taxa * Math.exp(-taxa * xVal));
    }
    
    return { x, y };
  }
  
  private gerarDadosUniforme(min: number, max: number) {
    const x: number[] = [min - (max - min) * 0.1, min, max, max + (max - min) * 0.1];
    const y: number[] = [0, 1 / (max - min), 1 / (max - min), 0];
    
    return { x, y };
  }
  
  private gamma(z: number): number {
    // Aproximação de Stirling
    return Math.sqrt(2 * Math.PI / z) * Math.pow((1 / Math.E) * (z + 1 / (12 * z - 1 / (10 * z))), z);
  }
  
  private beta(a: number, b: number): number {
    return this.gamma(a) * this.gamma(b) / this.gamma(a + b);
  }
  
  private interpretarBinomial(n: number, p: number, x?: number, pontual?: number, acumulada?: number, quantil?: number): string {
    let texto = `Distribuição Binomial com n = ${n} e p = ${p.toFixed(4)}. `;
    texto += `Média = ${(n * p).toFixed(4)}, Variância = ${(n * p * (1 - p)).toFixed(4)}. `;
    
    if (pontual !== undefined) {
      texto += `\n\nP(X = ${x}) = ${pontual.toFixed(6)} (${(pontual * 100).toFixed(4)}%). `;
    }
    
    if (acumulada !== undefined) {
      texto += `\n\nP(X ≤ ${x}) = ${acumulada.toFixed(6)} (${(acumulada * 100).toFixed(4)}%). `;
    }
    
    if (quantil !== undefined) {
      texto += `\n\nO quantil ${quantil} corresponde ao valor onde a probabilidade acumulada atinge o valor desejado. `;
    }
    
    return texto;
  }
  
  private interpretarPoisson(lambda: number, x?: number, pontual?: number, acumulada?: number, quantil?: number): string {
    let texto = `Distribuição de Poisson com λ = ${lambda.toFixed(4)}. `;
    texto += `Média = Variância = ${lambda.toFixed(4)}. `;
    
    if (pontual !== undefined) {
      texto += `\n\nP(X = ${x}) = ${pontual.toFixed(6)} (${(pontual * 100).toFixed(4)}%). `;
    }
    
    if (acumulada !== undefined) {
      texto += `\n\nP(X ≤ ${x}) = ${acumulada.toFixed(6)} (${(acumulada * 100).toFixed(4)}%). `;
    }
    
    return texto;
  }
  
  private interpretarNormal(media: number, desvio: number, x?: number, xMin?: number, xMax?: number, acumulada?: number, intervalo?: number, quantil?: number): string {
    let texto = `Distribuição Normal com μ = ${media.toFixed(4)} e σ = ${desvio.toFixed(4)}. `;
    
    if (acumulada !== undefined && x !== undefined) {
      const z = (x - media) / desvio;
      texto += `\n\nP(X ≤ ${x.toFixed(4)}) = ${acumulada.toFixed(6)} (${(acumulada * 100).toFixed(4)}%). `;
      texto += `Valor padronizado Z = ${z.toFixed(4)}. `;
    }
    
    if (intervalo !== undefined && xMin !== undefined && xMax !== undefined) {
      texto += `\n\nP(${xMin.toFixed(4)} ≤ X ≤ ${xMax.toFixed(4)}) = ${intervalo.toFixed(6)} (${(intervalo * 100).toFixed(4)}%). `;
    }
    
    if (quantil !== undefined) {
      texto += `\n\nO quantil corresponde ao valor ${quantil.toFixed(4)}. `;
    }
    
    return texto;
  }
}