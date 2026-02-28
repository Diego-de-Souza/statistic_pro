import { Injectable } from '@angular/core';
import { RegressaoLinearResultado, RegressaoInput } from '../interfaces/regressao.interface';
import { statistics } from '../utils/statistics.utils';

@Injectable({
  providedIn: 'root'
})
export class RegressaoService {
  
  calcularRegressaoLinear(input: RegressaoInput): RegressaoLinearResultado {
    const { x, y, nivelConfianca = 0.95 } = input;
    const n = x.length;
    
    if (n !== y.length || n < 2) {
      throw new Error('X e Y devem ter o mesmo tamanho e pelo menos 2 pontos');
    }
    
    // Médias
    const mediaX = statistics.mean(x);
    const mediaY = statistics.mean(y);
    
    // Somas dos quadrados e produtos
    let somaXY = 0;
    let somaX2 = 0;
    let somaY2 = 0;
    
    for (let i = 0; i < n; i++) {
      somaXY += (x[i] - mediaX) * (y[i] - mediaY);
      somaX2 += Math.pow(x[i] - mediaX, 2);
      somaY2 += Math.pow(y[i] - mediaY, 2);
    }
    
    // Coeficientes
    const coeficienteAngular = somaXY / somaX2;
    const intercepto = mediaY - coeficienteAngular * mediaX;
    
    // Valores estimados e resíduos
    const yEstimado: number[] = [];
    const residuos: number[] = [];
    
    for (let i = 0; i < n; i++) {
      const yEst = intercepto + coeficienteAngular * x[i];
      yEstimado.push(yEst);
      residuos.push(y[i] - yEst);
    }
    
    // Somas de quadrados para ANOVA
    let sqRegressao = 0;
    let sqResiduo = 0;
    let sqTotal = 0;
    
    for (let i = 0; i < n; i++) {
      sqRegressao += Math.pow(yEstimado[i] - mediaY, 2);
      sqResiduo += Math.pow(residuos[i], 2);
      sqTotal += Math.pow(y[i] - mediaY, 2);
    }
    
    // Graus de liberdade
    const glRegressao = 1; // Para regressão linear simples
    const glResiduo = n - 2;
    const glTotal = n - 1;
    
    // Quadrados médios
    const mqRegressao = sqRegressao / glRegressao;
    const mqResiduo = sqResiduo / glResiduo;
    
    // Estatística F
    const fCalculado = mqRegressao / mqResiduo;
    
    // R² e R² ajustado
    const rQuadrado = 1 - (sqResiduo / sqTotal);
    const rQuadradoAjustado = 1 - ((sqResiduo / glResiduo) / (sqTotal / glTotal));
    
    // Correlação de Pearson
    const correlacao = Math.sqrt(rQuadrado) * (coeficienteAngular > 0 ? 1 : -1);
    
    // Erros padrão
    const varianciaResiduos = mqResiduo;
    const erroPadraoEstimativa = Math.sqrt(varianciaResiduos);
    const erroPadraoCoeficiente = Math.sqrt(varianciaResiduos / somaX2);
    const erroPadraoIntercepto = erroPadraoCoeficiente * Math.sqrt((1/n) + (Math.pow(mediaX, 2) / somaX2));
    
    // Estatísticas t
    const tCalculadoCoeficiente = coeficienteAngular / erroPadraoCoeficiente;
    const tCalculadoIntercepto = intercepto / erroPadraoIntercepto;
    
    // P-valores (usando distribuição t)
    const pValorCoeficiente = this.calcularPValor(tCalculadoCoeficiente, glResiduo);
    const pValorIntercepto = this.calcularPValor(tCalculadoIntercepto, glResiduo);
    const pValorF = this.calcularPValorF(fCalculado, glRegressao, glResiduo);
    
    // Intervalos de confiança
    const tCritico = this.calcularTcritico(glResiduo, nivelConfianca);
    
    const icCoeficienteInferior = coeficienteAngular - tCritico * erroPadraoCoeficiente;
    const icCoeficienteSuperior = coeficienteAngular + tCritico * erroPadraoCoeficiente;
    const icInterceptoInferior = intercepto - tCritico * erroPadraoIntercepto;
    const icInterceptoSuperior = intercepto + tCritico * erroPadraoIntercepto;
    
    // Força da correlação
    let forcaCorrelacao = '';
    const rAbs = Math.abs(correlacao);
    if (rAbs >= 0.8) forcaCorrelacao = 'Forte';
    else if (rAbs >= 0.5) forcaCorrelacao = 'Moderada';
    else if (rAbs >= 0.3) forcaCorrelacao = 'Fraca';
    else forcaCorrelacao = 'Muito fraca';
    
    // Significância
    const significancia = pValorCoeficiente < 0.05 ? 
      'Significativo (p < 0.05)' : 'Não significativo (p ≥ 0.05)';
    
    // Equação da reta
    const equacao = `y = ${coeficienteAngular.toFixed(4)}x ${intercepto >= 0 ? '+' : '-'} ${Math.abs(intercepto).toFixed(4)}`;
    
    return {
      coeficienteAngular,
      intercepto,
      rQuadrado,
      rQuadradoAjustado,
      correlacao,
      sqRegressao,
      sqResiduo,
      sqTotal,
      glRegressao,
      glResiduo,
      glTotal,
      mqRegressao,
      mqResiduo,
      fCalculado,
      pValor: pValorF,
      erroPadraoEstimativa,
      erroPadraoCoeficiente,
      erroPadraoIntercepto,
      tCalculadoCoeficiente,
      tCalculadoIntercepto,
      pValorCoeficiente,
      pValorIntercepto,
      icCoeficienteInferior,
      icCoeficienteSuperior,
      icInterceptoInferior,
      icInterceptoSuperior,
      x,
      y,
      yEstimado,
      residuos,
      equacao,
      forcaCorrelacao,
      significancia
    };
  }
  
  private calcularPValor(t: number, gl: number): number {
    // Aproximação do p-valor usando distribuição t
    // Implementação simplificada
    const absT = Math.abs(t);
    
    // Tabela aproximada de valores críticos
    if (absT > 3.5) return 0.001;
    if (absT > 2.5) return 0.01;
    if (absT > 1.5) return 0.05;
    if (absT > 0.5) return 0.3;
    return 0.5;
  }
  
  private calcularPValorF(f: number, gl1: number, gl2: number): number {
    // Aproximação do p-valor para F
    if (f > 10) return 0.001;
    if (f > 5) return 0.01;
    if (f > 3) return 0.05;
    if (f > 2) return 0.1;
    return 0.5;
  }
  
  private calcularTcritico(gl: number, nivelConfianca: number = 0.95): number {
    // Valores aproximados da distribuição t para 95%
    if (gl <= 1) return 12.71;
    if (gl <= 2) return 4.30;
    if (gl <= 3) return 3.18;
    if (gl <= 4) return 2.78;
    if (gl <= 5) return 2.57;
    if (gl <= 6) return 2.45;
    if (gl <= 7) return 2.36;
    if (gl <= 8) return 2.31;
    if (gl <= 9) return 2.26;
    if (gl <= 10) return 2.23;
    if (gl <= 15) return 2.13;
    if (gl <= 20) return 2.09;
    if (gl <= 30) return 2.04;
    if (gl <= 40) return 2.02;
    if (gl <= 60) return 2.00;
    return 1.96;
  }
}