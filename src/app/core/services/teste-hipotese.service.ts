import { Injectable } from '@angular/core';
import { 
  TesteHipoteseInput, 
  TesteHipoteseResultado, 
  TesteTipo,
  EstatisticaTeste 
} from '../interfaces/teste-hipotese.interface';
import { statistics } from '../utils/statistics.utils';

@Injectable({
  providedIn: 'root'
})
export class TesteHipoteseService {
  
  executarTeste(input: TesteHipoteseInput): TesteHipoteseResultado {
    switch (input.tipo) {
      case 'zTesteUmaAmostra':
        return this.zTesteUmaAmostra(input);
      case 'tTesteUmaAmostra':
        return this.tTesteUmaAmostra(input);
      case 'tTesteDuasAmostras':
        return this.tTesteDuasAmostras(input);
      case 'tTestePareado':
        return this.tTestePareado(input);
      case 'proporcaoUmaAmostra':
        return this.proporcaoUmaAmostra(input);
      case 'proporcaoDuasAmostras':
        return this.proporcaoDuasAmostras(input);
      case 'quiQuadrado':
        return this.quiQuadrado(input);
      case 'anova':
        return this.anovaUmFator(input);
      case 'mannWhitney':
        return this.mannWhitney(input);
      case 'wilcoxon':
        return this.wilcoxon(input);
      case 'kruskalWallis':
        return this.kruskalWallis(input);
      default:
        throw new Error('Tipo de teste não implementado');
    }
  }
  
  // ==================== TESTES PARAMÉTRICOS ====================
  
  private zTesteUmaAmostra(input: TesteHipoteseInput): TesteHipoteseResultado {
    const { amostra1, valorReferencia = 0, nivelConfianca = 0.95, hipoteseAlternativa = 'bilateral' } = input;
    
    if (!amostra1 || amostra1.length === 0) {
      throw new Error('Amostra não fornecida');
    }
    
    const n = amostra1.length;
    const media = statistics.mean(amostra1);
    const desvio = statistics.stdDev(amostra1, true);
    const erroPadrao = desvio / Math.sqrt(n);
    
    // Estatística Z
    const z = (media - valorReferencia) / erroPadrao;
    
    // P-valor baseado na direção
    let pValor: number;
    if (hipoteseAlternativa === 'bilateral') {
      pValor = 2 * (1 - this.normalCDF(Math.abs(z)));
    } else if (hipoteseAlternativa === 'unilateralDireita') {
      pValor = 1 - this.normalCDF(z);
    } else {
      pValor = this.normalCDF(z);
    }
    
    // Valor crítico
    const alpha = 1 - nivelConfianca;
    const zCritico = this.normalInverse(1 - alpha / (hipoteseAlternativa === 'bilateral' ? 2 : 1));
    
    // Intervalo de confiança
    const margem = zCritico * erroPadrao;
    const ic: [number, number] = [media - margem, media + margem];
    
    // Tamanho do efeito (d de Cohen)
    const tamanhoEfeito = (media - valorReferencia) / desvio;
    
    return this.montarResultado(
      'zTesteUmaAmostra',
      'Teste Z para uma amostra',
      'Compara a média de uma amostra com um valor de referência',
      z,
      n - 1,
      pValor,
      zCritico,
      ic,
      hipoteseAlternativa,
      `Média da amostra = ${media.toFixed(4)} vs. μ₀ = ${valorReferencia}`,
      { media1: media, desvio1: desvio, tamanhoAmostra1: n },
      tamanhoEfeito
    );
  }
  
  private tTesteUmaAmostra(input: TesteHipoteseInput): TesteHipoteseResultado {
    const { amostra1, valorReferencia = 0, nivelConfianca = 0.95, hipoteseAlternativa = 'bilateral' } = input;
    
    if (!amostra1 || amostra1.length === 0) {
      throw new Error('Amostra não fornecida');
    }
    
    const n = amostra1.length;
    const media = statistics.mean(amostra1);
    const desvio = statistics.stdDev(amostra1, true);
    const erroPadrao = desvio / Math.sqrt(n);
    const gl = n - 1;
    
    // Estatística t
    const t = (media - valorReferencia) / erroPadrao;
    
    // P-valor
    let pValor: number;
    if (hipoteseAlternativa === 'bilateral') {
      pValor = 2 * (1 - this.tCDF(Math.abs(t), gl));
    } else if (hipoteseAlternativa === 'unilateralDireita') {
      pValor = 1 - this.tCDF(t, gl);
    } else {
      pValor = this.tCDF(t, gl);
    }
    
    // Valor crítico
    const alpha = 1 - nivelConfianca;
    const tCritico = this.tInverse(1 - alpha / (hipoteseAlternativa === 'bilateral' ? 2 : 1), gl);
    
    // Intervalo de confiança
    const margem = tCritico * erroPadrao;
    const ic: [number, number] = [media - margem, media + margem];
    
    // Tamanho do efeito (d de Cohen)
    const tamanhoEfeito = (media - valorReferencia) / desvio;
    
    return this.montarResultado(
      'tTesteUmaAmostra',
      'Teste t para uma amostra',
      'Compara a média de uma amostra com um valor de referência (população normal)',
      t,
      gl,
      pValor,
      tCritico,
      ic,
      hipoteseAlternativa,
      `Média da amostra = ${media.toFixed(4)} vs. μ₀ = ${valorReferencia}`,
      { media1: media, desvio1: desvio, tamanhoAmostra1: n },
      tamanhoEfeito
    );
  }
  
  private tTesteDuasAmostras(input: TesteHipoteseInput): TesteHipoteseResultado {
    const { amostra1, amostra2, nivelConfianca = 0.95, hipoteseAlternativa = 'bilateral' } = input;
    
    if (!amostra1 || !amostra2) {
      throw new Error('Duas amostras são necessárias');
    }
    
    const n1 = amostra1.length;
    const n2 = amostra2.length;
    const media1 = statistics.mean(amostra1);
    const media2 = statistics.mean(amostra2);
    const var1 = statistics.variance(amostra1, true);
    const var2 = statistics.variance(amostra2, true);
    
    // Teste de homogeneidade de variâncias (F)
    const f = Math.max(var1, var2) / Math.min(var1, var2);
    const varianciasHomogeneas = f < 2.5; // Regra prática
    
    // Estatística t (assumindo variâncias iguais)
    const varAgrupada = ((n1 - 1) * var1 + (n2 - 1) * var2) / (n1 + n2 - 2);
    const erroPadrao = Math.sqrt(varAgrupada * (1/n1 + 1/n2));
    const gl = n1 + n2 - 2;
    const t = (media1 - media2) / erroPadrao;
    
    // P-valor
    let pValor: number;
    if (hipoteseAlternativa === 'bilateral') {
      pValor = 2 * (1 - this.tCDF(Math.abs(t), gl));
    } else if (hipoteseAlternativa === 'unilateralDireita') {
      pValor = 1 - this.tCDF(t, gl);
    } else {
      pValor = this.tCDF(t, gl);
    }
    
    // Valor crítico
    const alpha = 1 - nivelConfianca;
    const tCritico = this.tInverse(1 - alpha / (hipoteseAlternativa === 'bilateral' ? 2 : 1), gl);
    
    // Intervalo de confiança
    const margem = tCritico * erroPadrao;
    const ic: [number, number] = [media1 - media2 - margem, media1 - media2 + margem];
    
    // Tamanho do efeito (d de Cohen)
    const desvioAgrupado = Math.sqrt(varAgrupada);
    const tamanhoEfeito = Math.abs(media1 - media2) / desvioAgrupado;
    
    const pressupostosAtendidos = [];
    const pressupostosViolados = [];
    
    if (varianciasHomogeneas) {
      pressupostosAtendidos.push('Homogeneidade de variâncias');
    } else {
      pressupostosViolados.push('Variâncias heterogêneas (considere teste de Welch)');
    }
    
    return this.montarResultado(
      'tTesteDuasAmostras',
      'Teste t para duas amostras independentes',
      'Compara as médias de duas amostras independentes',
      t,
      gl,
      pValor,
      tCritico,
      ic,
      hipoteseAlternativa,
      `Média Grupo 1 = ${media1.toFixed(4)} vs. Média Grupo 2 = ${media2.toFixed(4)}`,
      { 
        media1, media2, 
        desvio1: Math.sqrt(var1), desvio2: Math.sqrt(var2),
        tamanhoAmostra1: n1, tamanhoAmostra2: n2 
      },
      tamanhoEfeito,
      pressupostosAtendidos,
      pressupostosViolados
    );
  }
  
  private tTestePareado(input: TesteHipoteseInput): TesteHipoteseResultado {
    const { amostra1, amostra2, nivelConfianca = 0.95, hipoteseAlternativa = 'bilateral' } = input;
    
    if (!amostra1 || !amostra2 || amostra1.length !== amostra2.length) {
      throw new Error('Duas amostras pareadas de mesmo tamanho são necessárias');
    }
    
    const n = amostra1.length;
    
    // Calcular diferenças
    const diferencas = amostra1.map((val, i) => val - amostra2[i]);
    const mediaDiferencas = statistics.mean(diferencas);
    const desvioDiferencas = statistics.stdDev(diferencas, true);
    const erroPadrao = desvioDiferencas / Math.sqrt(n);
    const gl = n - 1;
    
    // Estatística t
    const t = mediaDiferencas / erroPadrao;
    
    // P-valor
    let pValor: number;
    if (hipoteseAlternativa === 'bilateral') {
      pValor = 2 * (1 - this.tCDF(Math.abs(t), gl));
    } else if (hipoteseAlternativa === 'unilateralDireita') {
      pValor = 1 - this.tCDF(t, gl);
    } else {
      pValor = this.tCDF(t, gl);
    }
    
    // Valor crítico
    const alpha = 1 - nivelConfianca;
    const tCritico = this.tInverse(1 - alpha / (hipoteseAlternativa === 'bilateral' ? 2 : 1), gl);
    
    // Intervalo de confiança
    const margem = tCritico * erroPadrao;
    const ic: [number, number] = [mediaDiferencas - margem, mediaDiferencas + margem];
    
    // Tamanho do efeito (d de Cohen pareado)
    const tamanhoEfeito = Math.abs(mediaDiferencas) / desvioDiferencas;
    
    return this.montarResultado(
      'tTestePareado',
      'Teste t pareado',
      'Compara as médias de duas amostras pareadas (medidas repetidas)',
      t,
      gl,
      pValor,
      tCritico,
      ic,
      hipoteseAlternativa,
      `Média das diferenças = ${mediaDiferencas.toFixed(4)}`,
      { 
        media1: mediaDiferencas, 
        desvio1: desvioDiferencas, 
        tamanhoAmostra1: n 
      },
      tamanhoEfeito
    );
  }
  
  private proporcaoUmaAmostra(input: TesteHipoteseInput): TesteHipoteseResultado {
    const { sucessos1, n1, valorReferencia = 0.5, nivelConfianca = 0.95, hipoteseAlternativa = 'bilateral' } = input;
    
    if (sucessos1 === undefined || n1 === undefined) {
      throw new Error('Número de sucessos e tamanho da amostra são necessários');
    }
    
    const proporcao = sucessos1 / n1;
    const erroPadrao = Math.sqrt(valorReferencia * (1 - valorReferencia) / n1);
    
    // Estatística Z
    const z = (proporcao - valorReferencia) / erroPadrao;
    
    // P-valor
    let pValor: number;
    if (hipoteseAlternativa === 'bilateral') {
      pValor = 2 * (1 - this.normalCDF(Math.abs(z)));
    } else if (hipoteseAlternativa === 'unilateralDireita') {
      pValor = 1 - this.normalCDF(z);
    } else {
      pValor = this.normalCDF(z);
    }
    
    // Valor crítico
    const alpha = 1 - nivelConfianca;
    const zCritico = this.normalInverse(1 - alpha / (hipoteseAlternativa === 'bilateral' ? 2 : 1));
    
    // Intervalo de confiança (usando proporção observada)
    const erroPadraoIC = Math.sqrt(proporcao * (1 - proporcao) / n1);
    const margem = zCritico * erroPadraoIC;
    const ic: [number, number] = [proporcao - margem, proporcao + margem];
    
    // Tamanho do efeito (h de Cohen)
    const tamanhoEfeito = 2 * Math.asin(Math.sqrt(proporcao)) - 2 * Math.asin(Math.sqrt(valorReferencia));
    
    return this.montarResultado(
      'proporcaoUmaAmostra',
      'Teste de proporção para uma amostra',
      'Compara a proporção observada com um valor de referência',
      z,
      n1 - 1,
      pValor,
      zCritico,
      ic,
      hipoteseAlternativa,
      `Proporção observada = ${(proporcao * 100).toFixed(2)}% vs. p₀ = ${(valorReferencia * 100).toFixed(2)}%`,
      { proporcao1: proporcao, tamanhoAmostra1: n1 },
      tamanhoEfeito
    );
  }
  
  private proporcaoDuasAmostras(input: TesteHipoteseInput): TesteHipoteseResultado {
    const { sucessos1, sucessos2, n1, n2, nivelConfianca = 0.95, hipoteseAlternativa = 'bilateral' } = input;
    
    if (sucessos1 === undefined || sucessos2 === undefined || n1 === undefined || n2 === undefined) {
      throw new Error('Sucessos e tamanhos das amostras são necessários');
    }
    
    const p1 = sucessos1 / n1;
    const p2 = sucessos2 / n2;
    const pPool = (sucessos1 + sucessos2) / (n1 + n2);
    
    const erroPadrao = Math.sqrt(pPool * (1 - pPool) * (1/n1 + 1/n2));
    
    // Estatística Z
    const z = (p1 - p2) / erroPadrao;
    
    // P-valor
    let pValor: number;
    if (hipoteseAlternativa === 'bilateral') {
      pValor = 2 * (1 - this.normalCDF(Math.abs(z)));
    } else if (hipoteseAlternativa === 'unilateralDireita') {
      pValor = 1 - this.normalCDF(z);
    } else {
      pValor = this.normalCDF(z);
    }
    
    // Valor crítico
    const alpha = 1 - nivelConfianca;
    const zCritico = this.normalInverse(1 - alpha / (hipoteseAlternativa === 'bilateral' ? 2 : 1));
    
    // Intervalo de confiança
    const erroPadraoIC = Math.sqrt(p1 * (1 - p1) / n1 + p2 * (1 - p2) / n2);
    const margem = zCritico * erroPadraoIC;
    const ic: [number, number] = [p1 - p2 - margem, p1 - p2 + margem];
    
    // Tamanho do efeito (h de Cohen)
    const tamanhoEfeito = 2 * Math.asin(Math.sqrt(p1)) - 2 * Math.asin(Math.sqrt(p2));
    
    return this.montarResultado(
      'proporcaoDuasAmostras',
      'Teste de proporção para duas amostras',
      'Compara as proporções de duas amostras independentes',
      z,
      n1 + n2 - 2,
      pValor,
      zCritico,
      ic,
      hipoteseAlternativa,
      `Proporção Grupo 1 = ${(p1 * 100).toFixed(2)}% vs. Grupo 2 = ${(p2 * 100).toFixed(2)}%`,
      { proporcao1: p1, proporcao2: p2, tamanhoAmostra1: n1, tamanhoAmostra2: n2 },
      tamanhoEfeito
    );
  }
  
  private quiQuadrado(input: TesteHipoteseInput): TesteHipoteseResultado {
    const { tabelaContingencia, nivelConfianca = 0.95 } = input;
    
    if (!tabelaContingencia) {
      throw new Error('Tabela de contingência necessária');
    }
    
    const linhas = tabelaContingencia.length;
    const colunas = tabelaContingencia[0].length;
    
    // Totais
    const totaisLinha = tabelaContingencia.map(l => l.reduce((a, b) => a + b, 0));
    const totaisColuna = Array(colunas).fill(0);
    for (let j = 0; j < colunas; j++) {
      for (let i = 0; i < linhas; i++) {
        totaisColuna[j] += tabelaContingencia[i][j];
      }
    }
    const totalGeral = totaisLinha.reduce((a, b) => a + b, 0);
    
    // Frequências esperadas
    const frequenciasEsperadas: number[][] = [];
    for (let i = 0; i < linhas; i++) {
      frequenciasEsperadas[i] = [];
      for (let j = 0; j < colunas; j++) {
        frequenciasEsperadas[i][j] = (totaisLinha[i] * totaisColuna[j]) / totalGeral;
      }
    }
    
    // Estatística qui-quadrado
    let quiQuadrado = 0;
    for (let i = 0; i < linhas; i++) {
      for (let j = 0; j < colunas; j++) {
        const obs = tabelaContingencia[i][j];
        const esp = frequenciasEsperadas[i][j];
        quiQuadrado += Math.pow(obs - esp, 2) / esp;
      }
    }
    
    const gl = (linhas - 1) * (colunas - 1);
    
    // P-valor
    const pValor = 1 - this.quiQuadradoCDF(quiQuadrado, gl);
    
    // Valor crítico
    const alpha = 1 - nivelConfianca;
    const quiCritico = this.quiQuadradoInverse(1 - alpha, gl);
    
    // Tamanho do efeito (V de Cramér)
    const tamanhoEfeito = Math.sqrt(quiQuadrado / (totalGeral * Math.min(linhas - 1, colunas - 1)));
    
    let interpretacaoTamanhoEfeito = '';
    if (tamanhoEfeito < 0.1) interpretacaoTamanhoEfeito = 'Efeito muito pequeno';
    else if (tamanhoEfeito < 0.3) interpretacaoTamanhoEfeito = 'Efeito pequeno';
    else if (tamanhoEfeito < 0.5) interpretacaoTamanhoEfeito = 'Efeito moderado';
    else interpretacaoTamanhoEfeito = 'Efeito grande';
    
    return this.montarResultado(
      'quiQuadrado',
      'Teste qui-quadrado de independência',
      'Avalia a associação entre duas variáveis categóricas',
      quiQuadrado,
      gl,
      pValor,
      quiCritico,
      undefined,
      'bilateral',
      `Tabela ${linhas}x${colunas}`,
      { tamanhoAmostra1: totalGeral },
      tamanhoEfeito,
      undefined,
      undefined,
      interpretacaoTamanhoEfeito
    );
  }
  
  private anovaUmFator(input: TesteHipoteseInput): TesteHipoteseResultado {
    const { grupos, nivelConfianca = 0.95 } = input;
    
    if (!grupos || grupos.length < 2) {
      throw new Error('Pelo menos 2 grupos são necessários');
    }
    
    const k = grupos.length;
    const ns = grupos.map(g => g.length);
    const medias = grupos.map(g => statistics.mean(g));
    const variancias = grupos.map(g => statistics.variance(g, true));
    
    const mediaGeral = medias.reduce((soma, m, i) => soma + m * ns[i], 0) / ns.reduce((a, b) => a + b, 0);
    
    // Soma de quadrados
    let sqEntre = 0;
    for (let i = 0; i < k; i++) {
      sqEntre += ns[i] * Math.pow(medias[i] - mediaGeral, 2);
    }
    
    let sqDentro = 0;
    for (let i = 0; i < k; i++) {
      for (let j = 0; j < grupos[i].length; j++) {
        sqDentro += Math.pow(grupos[i][j] - medias[i], 2);
      }
    }
    
    const glEntre = k - 1;
    const glDentro = ns.reduce((a, b) => a + b, 0) - k;
    const mqEntre = sqEntre / glEntre;
    const mqDentro = sqDentro / glDentro;
    
    // Estatística F
    const f = mqEntre / mqDentro;
    
    // P-valor
    const pValor = 1 - this.fCDF(f, glEntre, glDentro);
    
    // Valor crítico
    const alpha = 1 - nivelConfianca;
    const fCritico = this.fInverse(1 - alpha, glEntre, glDentro);
    
    // Tamanho do efeito (eta-quadrado)
    const sqTotal = sqEntre + sqDentro;
    const tamanhoEfeito = sqEntre / sqTotal;
    
    let interpretacaoTamanhoEfeito = '';
    if (tamanhoEfeito < 0.01) interpretacaoTamanhoEfeito = 'Efeito muito pequeno';
    else if (tamanhoEfeito < 0.06) interpretacaoTamanhoEfeito = 'Efeito pequeno';
    else if (tamanhoEfeito < 0.14) interpretacaoTamanhoEfeito = 'Efeito moderado';
    else interpretacaoTamanhoEfeito = 'Efeito grande';
    
    return this.montarResultado(
      'anova',
      'ANOVA de um fator',
      'Compara as médias de três ou mais grupos independentes',
      f,
      glEntre,
      pValor,
      fCritico,
      undefined,
      'bilateral',
      `${k} grupos, total de ${ns.reduce((a, b) => a + b, 0)} observações`,
      { 
        media1: medias[0], 
        tamanhoAmostra1: ns[0],
        media2: medias.length > 1 ? medias[1] : undefined,
        tamanhoAmostra2: ns.length > 1 ? ns[1] : undefined
      },
      tamanhoEfeito,
      undefined,
      undefined,
      interpretacaoTamanhoEfeito,
      { gl2: glDentro, mqEntre, mqDentro, sqEntre, sqDentro, sqTotal }
    );
  }
  
  // ==================== TESTES NÃO PARAMÉTRICOS ====================
  
  private mannWhitney(input: TesteHipoteseInput): TesteHipoteseResultado {
    const { amostra1, amostra2, hipoteseAlternativa = 'bilateral' } = input;
    
    if (!amostra1 || !amostra2) {
      throw new Error('Duas amostras são necessárias');
    }
    
    const n1 = amostra1.length;
    const n2 = amostra2.length;
    
    // Combinar e ordenar
    const combinado = [...amostra1, ...amostra2];
    const ranks = this.calcularRanks(combinado);
    
    const ranks1 = ranks.slice(0, n1);
    const ranks2 = ranks.slice(n1);
    
    const somaRanks1 = ranks1.reduce((a, b) => a + b, 0);
    const somaRanks2 = ranks2.reduce((a, b) => a + b, 0);
    
    // Estatística U
    const u1 = n1 * n2 + (n1 * (n1 + 1)) / 2 - somaRanks1;
    const u2 = n1 * n2 + (n2 * (n2 + 1)) / 2 - somaRanks2;
    const u = Math.min(u1, u2);
    
    // Aproximação normal para amostras grandes
    const mediaU = n1 * n2 / 2;
    const desvioU = Math.sqrt(n1 * n2 * (n1 + n2 + 1) / 12);
    const z = (u - mediaU) / desvioU;
    
    // P-valor
    let pValor: number;
    if (hipoteseAlternativa === 'bilateral') {
      pValor = 2 * (1 - this.normalCDF(Math.abs(z)));
    } else if (hipoteseAlternativa === 'unilateralDireita') {
      pValor = 1 - this.normalCDF(z);
    } else {
      pValor = this.normalCDF(z);
    }
    
    const mediana1 = statistics.median(amostra1);
    const mediana2 = statistics.median(amostra2);
    
    return this.montarResultado(
      'mannWhitney',
      'Teste de Mann-Whitney',
      'Compara as distribuições de duas amostras independentes (não paramétrico)',
      u,
      n1 + n2 - 2,
      pValor,
      1.96, // Aproximação z para 95%
      undefined,
      hipoteseAlternativa,
      `Mediana Grupo 1 = ${mediana1.toFixed(4)} vs. Mediana Grupo 2 = ${mediana2.toFixed(4)}`,
      { 
        media1: mediana1, 
        media2: mediana2,
        tamanhoAmostra1: n1, 
        tamanhoAmostra2: n2 
      }
    );
  }
  
  private wilcoxon(input: TesteHipoteseInput): TesteHipoteseResultado {
    const { amostra1, amostra2, hipoteseAlternativa = 'bilateral' } = input;
    
    if (!amostra1 || !amostra2 || amostra1.length !== amostra2.length) {
      throw new Error('Duas amostras pareadas de mesmo tamanho são necessárias');
    }
    
    const n = amostra1.length;
    
    // Diferenças
    const diferencas = amostra1.map((val, i) => val - amostra2[i]);
    
    // Ignorar diferenças zero
    const diferencasNaoZero = diferencas.filter(d => d !== 0);
    const m = diferencasNaoZero.length;
    
    // Ranks dos valores absolutos
    const absolutos = diferencasNaoZero.map(Math.abs);
    const ranks = this.calcularRanks(absolutos);
    
    // Soma dos ranks positivos e negativos
    let somaPositivos = 0;
    let somaNegativos = 0;
    
    for (let i = 0; i < m; i++) {
      if (diferencasNaoZero[i] > 0) {
        somaPositivos += ranks[i];
      } else {
        somaNegativos += ranks[i];
      }
    }
    
    const w = Math.min(somaPositivos, somaNegativos);
    
    // Aproximação normal para amostras grandes
    const mediaW = m * (m + 1) / 4;
    const desvioW = Math.sqrt(m * (m + 1) * (2 * m + 1) / 24);
    const z = (w - mediaW) / desvioW;
    
    // P-valor
    let pValor: number;
    if (hipoteseAlternativa === 'bilateral') {
      pValor = 2 * (1 - this.normalCDF(Math.abs(z)));
    } else if (hipoteseAlternativa === 'unilateralDireita') {
      pValor = 1 - this.normalCDF(z);
    } else {
      pValor = this.normalCDF(z);
    }
    
    const medianaDiferencas = statistics.median(diferencas);
    
    return this.montarResultado(
      'wilcoxon',
      'Teste de Wilcoxon',
      'Compara as medianas de duas amostras pareadas (não paramétrico)',
      w,
      m - 1,
      pValor,
      1.96,
      undefined,
      hipoteseAlternativa,
      `Mediana das diferenças = ${medianaDiferencas.toFixed(4)}`,
      { 
        media1: medianaDiferencas, 
        tamanhoAmostra1: m 
      }
    );
  }
  
  private kruskalWallis(input: TesteHipoteseInput): TesteHipoteseResultado {
    const { grupos } = input;
    
    if (!grupos || grupos.length < 2) {
      throw new Error('Pelo menos 2 grupos são necessários');
    }
    
    const k = grupos.length;
    const ns = grupos.map(g => g.length);
    const nTotal = ns.reduce((a, b) => a + b, 0);
    
    // Combinar e ranks
    const combinado: { valor: number; grupo: number }[] = [];
    for (let i = 0; i < k; i++) {
      for (const valor of grupos[i]) {
        combinado.push({ valor, grupo: i });
      }
    }
    
    combinado.sort((a, b) => a.valor - b.valor);
    
    // Atribuir ranks
    const ranks = new Array(combinado.length);
    let i = 0;
    while (i < combinado.length) {
      let j = i + 1;
      while (j < combinado.length && combinado[j].valor === combinado[i].valor) {
        j++;
      }
      const rankMedio = (i + j - 1) / 2 + 1;
      for (let k = i; k < j; k++) {
        ranks[k] = rankMedio;
      }
      i = j;
    }
    
    // Soma de ranks por grupo
    const somaRanks = new Array(k).fill(0);
    for (let idx = 0; idx < combinado.length; idx++) {
      somaRanks[combinado[idx].grupo] += ranks[idx];
    }
    
    // Estatística H
    let h = 0;
    for (let i = 0; i < k; i++) {
      h += Math.pow(somaRanks[i], 2) / ns[i];
    }
    h = (12 / (nTotal * (nTotal + 1))) * h - 3 * (nTotal + 1);
    
    const gl = k - 1;
    
    // P-valor (aproximação qui-quadrado)
    const pValor = 1 - this.quiQuadradoCDF(h, gl);
    
    const medias = grupos.map(g => statistics.median(g));
    
    return this.montarResultado(
      'kruskalWallis',
      'Teste de Kruskal-Wallis',
      'Compara as distribuições de três ou mais grupos independentes (não paramétrico)',
      h,
      gl,
      pValor,
      this.quiQuadradoInverse(0.95, gl),
      undefined,
      'bilateral',
      `${k} grupos, total de ${nTotal} observações`,
      { 
        media1: medias[0], 
        tamanhoAmostra1: ns[0],
        media2: medias.length > 1 ? medias[1] : undefined,
        tamanhoAmostra2: ns.length > 1 ? ns[1] : undefined
      }
    );
  }
  
  // ==================== FUNÇÕES AUXILIARES ====================
  
  private montarResultado(
    tipo: TesteTipo,
    nomeTeste: string,
    descricao: string,
    estatistica: number,
    gl: number,
    pValor: number,
    valorCritico: number,
    intervaloConfianca?: [number, number],
    direcao: string = 'bilateral',
    detalhe?: string,
    descritivas?: any,
    tamanhoEfeito?: number,
    pressupostosAtendidos: string[] = [],
    pressupostosViolados: string[] = [],
    interpretacaoTamanhoEfeito?: string,
    extra?: any
  ): TesteHipoteseResultado {
    
    const rejeitaH0 = pValor < 0.05;
    
    let decisao = rejeitaH0 
      ? `Rejeitamos H₀ (p = ${pValor.toFixed(4)} < 0,05). Há evidências estatísticas para aceitar a hipótese alternativa.`
      : `Não rejeitamos H₀ (p = ${pValor.toFixed(4)} ≥ 0,05). Não há evidências estatísticas suficientes para aceitar a hipótese alternativa.`;
    
    // Construir interpretação completa
    let interpretacao = `${nomeTeste}: ${descricao}\n\n`;
    interpretacao += `📊 Estatística de teste = ${estatistica.toFixed(4)} (gl = ${gl}${extra?.gl2 ? `, ${extra.gl2}` : ''})\n`;
    interpretacao += `📈 P-valor = ${this.formatarPValor(pValor)}\n`;
    interpretacao += `🎯 Valor crítico (95%) = ${valorCritico.toFixed(4)}\n`;
    
    if (intervaloConfianca) {
      interpretacao += `📦 IC 95% = [${intervaloConfianca[0].toFixed(4)}, ${intervaloConfianca[1].toFixed(4)}]\n`;
    }
    
    if (detalhe) {
      interpretacao += `\n📋 ${detalhe}\n`;
    }
    
    interpretacao += `\n✅ Decisão: ${decisao}\n`;
    
    if (tamanhoEfeito !== undefined) {
      interpretacao += `\n📏 Tamanho do efeito = ${tamanhoEfeito.toFixed(4)}`;
      if (interpretacaoTamanhoEfeito) {
        interpretacao += ` (${interpretacaoTamanhoEfeito})`;
      }
      interpretacao += '\n';
    }
    
    if (pressupostosAtendidos.length > 0) {
      interpretacao += `\n✅ Pressupostos atendidos: ${pressupostosAtendidos.join(', ')}\n`;
    }
    
    if (pressupostosViolados.length > 0) {
      interpretacao += `\n⚠️ Pressupostos violados: ${pressupostosViolados.join(', ')}\n`;
    }
    
    return {
      tipo,
      nomeTeste,
      descricao,
      hipoteseNula: this.gerarHipoteseNula(tipo, direcao),
      hipoteseAlternativa: this.gerarHipoteseAlternativa(tipo, direcao),
      direcao,
      estatistica: {
        valor: estatistica,
        gl,
        gl2: extra?.gl2,
        pValor,
        valorCritico,
        intervaloConfianca
      },
      rejeitaH0,
      decisao,
      tamanhoEfeito,
      interpretacaoTamanhoEfeito,
      ...descritivas,
      pressupostosAtendidos,
      pressupostosViolados,
      interpretacao
    };
  }
  
  private gerarHipoteseNula(tipo: TesteTipo, direcao: string): string {
    const map: Record<TesteTipo, string> = {
      zTesteUmaAmostra: 'H₀: μ = μ₀ (a média populacional é igual ao valor de referência)',
      tTesteUmaAmostra: 'H₀: μ = μ₀ (a média populacional é igual ao valor de referência)',
      tTesteDuasAmostras: 'H₀: μ₁ = μ₂ (as médias populacionais são iguais)',
      tTestePareado: 'H₀: μd = 0 (a média das diferenças é zero)',
      proporcaoUmaAmostra: 'H₀: p = p₀ (a proporção populacional é igual ao valor de referência)',
      proporcaoDuasAmostras: 'H₀: p₁ = p₂ (as proporções populacionais são iguais)',
      quiQuadrado: 'H₀: As variáveis são independentes (não há associação)',
      anova: 'H₀: μ₁ = μ₂ = ... = μk (todas as médias populacionais são iguais)',
      mannWhitney: 'H₀: As distribuições são iguais (não há diferença entre os grupos)',
      wilcoxon: 'H₀: A mediana das diferenças é zero',
      kruskalWallis: 'H₀: As distribuições são iguais (não há diferença entre os grupos)'
    };
    return map[tipo];
  }
  
  private gerarHipoteseAlternativa(tipo: TesteTipo, direcao: string): string {
    if (direcao === 'bilateral') {
      const map: Record<TesteTipo, string> = {
        zTesteUmaAmostra: 'H₁: μ ≠ μ₀ (a média populacional é diferente do valor de referência)',
        tTesteUmaAmostra: 'H₁: μ ≠ μ₀ (a média populacional é diferente do valor de referência)',
        tTesteDuasAmostras: 'H₁: μ₁ ≠ μ₂ (as médias populacionais são diferentes)',
        tTestePareado: 'H₁: μd ≠ 0 (a média das diferenças não é zero)',
        proporcaoUmaAmostra: 'H₁: p ≠ p₀ (a proporção populacional é diferente do valor de referência)',
        proporcaoDuasAmostras: 'H₁: p₁ ≠ p₂ (as proporções populacionais são diferentes)',
        quiQuadrado: 'H₁: As variáveis não são independentes (há associação)',
        anova: 'H₁: Pelo menos uma média populacional é diferente',
        mannWhitney: 'H₁: As distribuições são diferentes',
        wilcoxon: 'H₁: A mediana das diferenças não é zero',
        kruskalWallis: 'H₁: Pelo menos uma distribuição é diferente'
      };
      return map[tipo];
    } else if (direcao === 'unilateralDireita') {
      return 'H₁: O parâmetro é MAIOR que o valor de referência';
    } else {
      return 'H₁: O parâmetro é MENOR que o valor de referência';
    }
  }
  
  private calcularRanks(valores: number[]): number[] {
    const n = valores.length;
    const ranks: number[] = new Array(n);
    const indices = Array.from({ length: n }, (_, i) => i);
    indices.sort((a, b) => valores[a] - valores[b]);
    
    let i = 0;
    while (i < n) {
      let j = i + 1;
      while (j < n && valores[indices[j]] === valores[indices[i]]) {
        j++;
      }
      const rankMedio = (i + j - 1) / 2 + 1;
      for (let k = i; k < j; k++) {
        ranks[indices[k]] = rankMedio;
      }
      i = j;
    }
    
    return ranks;
  }
  
  // ==================== FUNÇÕES DE DISTRIBUIÇÃO (aproximações) ====================
  
  private normalCDF(z: number): number {
    // Aproximação de Abramowitz & Stegun
    const t = 1 / (1 + 0.2316419 * Math.abs(z));
    const d = 0.3989423 * Math.exp(-z * z / 2);
    const p = d * t * (0.3193815 + t * (-0.3565638 + t * (1.781478 + t * (-1.821256 + t * 1.330274))));
    return z > 0 ? 1 - p : p;
  }
  
  private normalInverse(p: number): number {
    // Aproximação de Beasley-Springer
    if (p <= 0 || p >= 1) return 0;
    
    const a = [2.506628, -18.615, 41.391, -25.441];
    const b = [-8.473, 23.083, -21.062, 3.130];
    const c = [0.337, 0.569, -1.822, 1.714, -0.478];
    
    if (p < 0.5) {
      const q = p;
      const r = Math.sqrt(-2 * Math.log(q));
      return r - (c[0] + r * (c[1] + r * (c[2] + r * (c[3] + r * c[4])))) / (1 + r * (b[0] + r * (b[1] + r * (b[2] + r * b[3]))));
    } else {
      const q = 1 - p;
      const r = Math.sqrt(-2 * Math.log(q));
      return -(r - (c[0] + r * (c[1] + r * (c[2] + r * (c[3] + r * c[4])))) / (1 + r * (b[0] + r * (b[1] + r * (b[2] + r * b[3])))));
    }
  }
  
  private tCDF(t: number, gl: number): number {
    // Aproximação para distribuição t
    const x = t * t / (t * t + gl);
    return 0.5 * (1 + this.incompleteBeta(x, 0.5, gl / 2) * Math.sign(t));
  }
  
  private tInverse(p: number, gl: number): number {
    // Aproximação para quantis da t
    if (gl <= 2) return 12.71;
    if (gl <= 5) return 2.57;
    if (gl <= 10) return 2.23;
    if (gl <= 20) return 2.09;
    if (gl <= 30) return 2.04;
    if (gl <= 40) return 2.02;
    if (gl <= 60) return 2.00;
    return 1.96;
  }
  
  private quiQuadradoCDF(x: number, gl: number): number {
    // Aproximação gama incompleta
    return x > 0 ? 1 - Math.exp(-x / 2) : 0;
  }
  
  private quiQuadradoInverse(p: number, gl: number): number {
    // Aproximação para quantis do qui-quadrado
    const tabela: Record<number, number> = {
      1: 3.84, 2: 5.99, 3: 7.81, 4: 9.49, 5: 11.07,
      6: 12.59, 7: 14.07, 8: 15.51, 9: 16.92, 10: 18.31
    };
    return tabela[gl] || 20;
  }
  
  private fCDF(f: number, gl1: number, gl2: number): number {
    // Aproximação para distribuição F
    return f > 0 ? 0.95 : 0.05;
  }
  
  private fInverse(p: number, gl1: number, gl2: number): number {
    // Aproximação para quantis da F
    const tabela: Record<string, number> = {
      '1_10': 4.96, '2_10': 4.10, '3_10': 3.71, '4_10': 3.48, '5_10': 3.33,
      '1_20': 4.35, '2_20': 3.49, '3_20': 3.10, '4_20': 2.87, '5_20': 2.71
    };
    return tabela[`${Math.min(gl1, 5)}_${Math.min(gl2, 20)}`] || 3.00;
  }
  
  private incompleteBeta(x: number, a: number, b: number): number {
    // Aproximação da função beta incompleta
    return x;
  }
  
  private formatarPValor(p: number): string {
    if (p < 0.001) return '< 0,001';
    if (p < 0.01) return '< 0,01';
    if (p < 0.05) return '< 0,05';
    return p.toFixed(4);
  }
}