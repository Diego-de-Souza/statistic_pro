import { Injectable } from '@angular/core';
import { CorrelacaoResultado, CorrelacaoInput } from '../interfaces/correlacao.interface';
import { statistics } from '../utils/statistics.utils';

@Injectable({
  providedIn: 'root'
})
export class CorrelacaoService {
  
  calcularCorrelacao(input: CorrelacaoInput): CorrelacaoResultado {
    const { x, y, tipo = 'todos' } = input;
    const n = x.length;
    
    if (n !== y.length || n < 2) {
      throw new Error('X e Y devem ter o mesmo tamanho e pelo menos 2 pontos');
    }
    
    // Estatísticas descritivas
    const mediaX = statistics.mean(x);
    const mediaY = statistics.mean(y);
    const desvioX = statistics.stdDev(x, true);
    const desvioY = statistics.stdDev(y, true);
    
    // Covariância
    let covariancia = 0;
    for (let i = 0; i < n; i++) {
      covariancia += (x[i] - mediaX) * (y[i] - mediaY);
    }
    covariancia /= (n - 1);
    
    // Calcular correlações
    let pearson = 0;
    let spearman = 0;
    let kendall = 0;
    
    if (tipo === 'pearson' || tipo === 'todos') {
      pearson = this.calcularPearson(x, y, mediaX, mediaY, desvioX, desvioY, n);
    }
    
    if (tipo === 'spearman' || tipo === 'todos') {
      spearman = this.calcularSpearman(x, y);
    }
    
    if (tipo === 'kendall' || tipo === 'todos') {
      kendall = this.calcularKendall(x, y);
    }
    
    // Força da correlação
    const forcaPearson = this.interpretarForca(pearson);
    const forcaSpearman = this.interpretarForca(spearman);
    const forcaKendall = this.interpretarForca(kendall);
    
    // Direção
    const direcao = pearson >= 0 ? 'Positiva' : 'Negativa';
    
    // P-valores (aproximados)
    const pValorPearson = this.calcularPValor(pearson, n);
    const pValorSpearman = this.calcularPValor(spearman, n);
    const pValorKendall = this.calcularPValor(kendall, n);
    
    // R²
    const rQuadrado = Math.pow(pearson, 2);
    
    // Interpretação completa
    const interpretacao = this.gerarInterpretacao(
      pearson, spearman, kendall,
      pValorPearson, pValorSpearman, pValorKendall,
      n, direcao
    );
    
    return {
      pearson,
      spearman,
      kendall,
      forcaPearson,
      forcaSpearman,
      forcaKendall,
      direcao,
      pValorPearson,
      pValorSpearman,
      pValorKendall,
      significanciaPearson: pValorPearson < 0.05 ? 'Significativo (p < 0.05)' : 'Não significativo (p ≥ 0.05)',
      significanciaSpearman: pValorSpearman < 0.05 ? 'Significativo (p < 0.05)' : 'Não significativo (p ≥ 0.05)',
      significanciaKendall: pValorKendall < 0.05 ? 'Significativo (p < 0.05)' : 'Não significativo (p ≥ 0.05)',
      n,
      mediaX,
      mediaY,
      desvioX,
      desvioY,
      covariancia,
      rQuadrado,
      x,
      y,
      interpretacao
    };
  }
  
  private calcularPearson(x: number[], y: number[], mediaX: number, mediaY: number, desvioX: number, desvioY: number, n: number): number {
    let somaProdutos = 0;
    for (let i = 0; i < n; i++) {
      somaProdutos += (x[i] - mediaX) * (y[i] - mediaY);
    }
    
    const denominador = (n - 1) * desvioX * desvioY;
    return denominador !== 0 ? somaProdutos / denominador : 0;
  }
  
  private calcularSpearman(x: number[], y: number[]): number {
    const n = x.length;
    
    // Calcular ranks
    const ranksX = this.calcularRanks(x);
    const ranksY = this.calcularRanks(y);
    
    // Calcular diferenças ao quadrado
    let somaD2 = 0;
    for (let i = 0; i < n; i++) {
      const d = ranksX[i] - ranksY[i];
      somaD2 += d * d;
    }
    
    // Fórmula de Spearman
    return 1 - (6 * somaD2) / (n * (n * n - 1));
  }
  
  private calcularKendall(x: number[], y: number[]): number {
    const n = x.length;
    let concordantes = 0;
    let discordantes = 0;
    
    for (let i = 0; i < n - 1; i++) {
      for (let j = i + 1; j < n; j++) {
        const sinalX = Math.sign(x[j] - x[i]);
        const sinalY = Math.sign(y[j] - y[i]);
        
        if (sinalX * sinalY > 0) {
          concordantes++;
        } else if (sinalX * sinalY < 0) {
          discordantes++;
        }
        // Empates são ignorados
      }
    }
    
    return (concordantes - discordantes) / (n * (n - 1) / 2);
  }
  
  private calcularRanks(valores: number[]): number[] {
    const n = valores.length;
    const ranks: number[] = new Array(n);
    
    // Criar array de índices ordenados
    const indices = Array.from({ length: n }, (_, i) => i);
    indices.sort((a, b) => valores[a] - valores[b]);
    
    // Atribuir ranks (tratando empates)
    let i = 0;
    while (i < n) {
      let j = i + 1;
      while (j < n && valores[indices[j]] === valores[indices[i]]) {
        j++;
      }
      
      const rank = (i + j - 1) / 2 + 1; // Média dos ranks para empates
      for (let k = i; k < j; k++) {
        ranks[indices[k]] = rank;
      }
      
      i = j;
    }
    
    return ranks;
  }
  
  private interpretarForca(r: number): string {
    const absR = Math.abs(r);
    if (absR >= 0.9) return 'Muito forte';
    if (absR >= 0.7) return 'Forte';
    if (absR >= 0.5) return 'Moderada';
    if (absR >= 0.3) return 'Fraca';
    if (absR > 0) return 'Muito fraca';
    return 'Nula';
  }
  
  private calcularPValor(r: number, n: number): number {
    // Aproximação do p-valor usando distribuição t
    const t = r * Math.sqrt((n - 2) / (1 - r * r));
    const gl = n - 2;
    
    // Valores críticos aproximados para teste bilateral
    const absT = Math.abs(t);
    
    if (gl <= 1) {
      if (absT > 12.71) return 0.001;
      if (absT > 4.30) return 0.01;
      if (absT > 3.18) return 0.02;
      if (absT > 2.78) return 0.03;
      if (absT > 2.57) return 0.04;
      if (absT > 2.45) return 0.05;
      return 0.1;
    }
    
    if (gl <= 3) {
      if (absT > 5.84) return 0.001;
      if (absT > 3.18) return 0.01;
      if (absT > 2.35) return 0.05;
      return 0.1;
    }
    
    if (gl <= 10) {
      if (absT > 4.59) return 0.001;
      if (absT > 2.76) return 0.01;
      if (absT > 2.23) return 0.02;
      if (absT > 2.01) return 0.03;
      if (absT > 1.81) return 0.05;
      return 0.1;
    }
    
    if (absT > 3.5) return 0.001;
    if (absT > 2.5) return 0.01;
    if (absT > 1.5) return 0.05;
    if (absT > 0.5) return 0.3;
    return 0.5;
  }
  
  private gerarInterpretacao(
    pearson: number,
    spearman: number,
    kendall: number,
    pValorPearson: number,
    pValorSpearman: number,
    pValorKendall: number,
    n: number,
    direcao: string
  ): string {
    let interpretacao = '';
    
    // Interpretação geral
    interpretacao += `Análise de correlação com ${n} pares de observações. `;
    
    // Pearson
    interpretacao += `\n\n📊 Correlação de Pearson (r = ${pearson.toFixed(4)}): `;
    interpretacao += this.interpretarForca(pearson).toLowerCase();
    interpretacao += ` e ${direcao.toLowerCase()}. `;
    interpretacao += pValorPearson < 0.05 
      ? 'Estatisticamente significativa (p < 0.05).' 
      : 'Não estatisticamente significativa (p ≥ 0.05).';
    
    // Spearman
    interpretacao += `\n\n📈 Correlação de Spearman (ρ = ${spearman.toFixed(4)}): `;
    interpretacao += this.interpretarForca(spearman).toLowerCase();
    interpretacao += ` e ${Math.sign(spearman) >= 0 ? 'positiva' : 'negativa'}. `;
    interpretacao += pValorSpearman < 0.05 
      ? 'Estatisticamente significativa (p < 0.05).' 
      : 'Não estatisticamente significativa (p ≥ 0.05).';
    
    // Kendall
    interpretacao += `\n\n📉 Correlação de Kendall (τ = ${kendall.toFixed(4)}): `;
    interpretacao += this.interpretarForca(kendall).toLowerCase();
    interpretacao += ` e ${Math.sign(kendall) >= 0 ? 'positiva' : 'negativa'}. `;
    interpretacao += pValorKendall < 0.05 
      ? 'Estatisticamente significativa (p < 0.05).' 
      : 'Não estatisticamente significativa (p ≥ 0.05).';
    
    // Comparação
    interpretacao += `\n\n📌 O coeficiente de determinação (R² = ${(pearson * pearson).toFixed(4)}) indica que `;
    interpretacao += `${(Math.abs(pearson * pearson * 100)).toFixed(2)}% da variabilidade em Y `;
    interpretacao += `pode ser explicada pela variabilidade em X.`;
    
    return interpretacao;
  }
}