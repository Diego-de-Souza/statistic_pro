import { Injectable } from '@angular/core';
import { 
  DadosDescritivaInput,
  ResultadoDescritiva,
  MedidasPosicao,
  MedidasDispersao,
  MedidasForma,
  TabelaFrequenciaNaoAgrupada,
  ClasseAgrupada,
  TabelaFrequenciaAgrupada,
  EstatisticasOrdenacao
} from '../interfaces/descritiva.interface';

@Injectable({
  providedIn: 'root'
})
export class DescritivaService {
  
  calcularEstatisticas(input: DadosDescritivaInput): ResultadoDescritiva {
    if (input.tipoAnalise === 'naoAgrupada') {
      return this.calcularNaoAgrupada(input);
    } else {
      return this.calcularAgrupada(input);
    }
  }
  
  // ==================== ANÁLISE NÃO AGRUPADA ====================
  
  private calcularNaoAgrupada(input: DadosDescritivaInput): ResultadoDescritiva {
    const valores = [...input.valores].sort((a, b) => a - b);
    const n = valores.length;
    
    // Medidas de posição
    const medidasPosicao = this.calcularMedidasPosicao(valores);
    
    // Medidas de dispersão
    const medidasDispersao = this.calcularMedidasDispersao(valores, medidasPosicao.media, input.tipoDado, n);
    
    // Medidas de forma
    const medidasForma = this.calcularMedidasForma(valores, medidasPosicao.media, medidasDispersao.desvioPadrao, n);
    
    // Tabela de frequência
    const tabelaFrequencia = this.gerarTabelaFrequenciaNaoAgrupada(valores, medidasPosicao.media);
    
    // Estatísticas de ordenação
    const ordenacao = this.calcularEstatisticasOrdenacao(valores);
    
    // Interpretações
    const interpretacoes = this.gerarInterpretacoes(
      medidasPosicao, 
      medidasDispersao, 
      medidasForma, 
      input.tipoDado,
      n
    );
    
    return {
      tipoDado: input.tipoDado,
      tipoAnalise: 'naoAgrupada',
      n,
      medidasPosicao,
      medidasDispersao,
      medidasForma,
      tabelaFrequencia,
      ordenacao,
      interpretacoes,
      timestamp: new Date()
    };
  }
  
  private calcularMedidasPosicao(valores: number[]): MedidasPosicao {
    const n = valores.length;
    
    // Média
    const media = valores.reduce((a, b) => a + b, 0) / n;
    
    // Mediana
    const mediana = this.calcularMediana(valores);
    
    // Moda
    const moda = this.calcularModa(valores);
    
    // Quartis
    const quartis = this.calcularQuartis(valores);
    
    // Decis
    const decis: number[] = [];
    for (let i = 1; i <= 9; i++) {
      decis.push(this.calcularPercentil(valores, i * 10));
    }
    
    // Percentis
    const percentis = {
      p10: this.calcularPercentil(valores, 10),
      p25: quartis.q1,
      p50: quartis.q2,
      p75: quartis.q3,
      p90: this.calcularPercentil(valores, 90),
      p95: this.calcularPercentil(valores, 95),
      p99: this.calcularPercentil(valores, 99)
    };
    
    return {
      media,
      mediana,
      moda,
      quartis,
      decis,
      percentis
    };
  }
  
  private calcularMedidasDispersao(
    valores: number[], 
    media: number, 
    tipoDado: 'populacional' | 'amostral',
    n: number
  ): MedidasDispersao {
    // Amplitude
    const minimo = Math.min(...valores);
    const maximo = Math.max(...valores);
    const amplitude = maximo - minimo;
    
    // Soma dos quadrados
    let somaQuadrados = 0;
    for (const v of valores) {
      somaQuadrados += Math.pow(v - media, 2);
    }
    
    // Variância
    const variancia = tipoDado === 'populacional' 
      ? somaQuadrados / n 
      : somaQuadrados / (n - 1);
    
    // Desvio padrão
    const desvioPadrao = Math.sqrt(variancia);
    
    // Coeficiente de variação
    const coeficienteVariacao = media !== 0 ? (desvioPadrao / Math.abs(media)) * 100 : 0;
    
    // Erro padrão
    const erroPadrao = desvioPadrao / Math.sqrt(n);
    
    // Amplitude interquartil
    const q1 = this.calcularPercentil(valores, 25);
    const q3 = this.calcularPercentil(valores, 75);
    const amplitudeInterquartil = q3 - q1;
    
    // Desvio quartil
    const desvioQuartil = amplitudeInterquartil / 2;
    
    return {
      amplitude,
      variancia,
      desvioPadrao,
      coeficienteVariacao,
      erroPadrao,
      amplitudeInterquartil,
      desvioQuartil,
      somaQuadrados
    };
  }
  
  private calcularMedidasForma(
    valores: number[], 
    media: number, 
    desvioPadrao: number,
    n: number
  ): MedidasForma {
    // Assimetria (coeficiente de Pearson)
    let somaCubos = 0;
    for (const v of valores) {
      somaCubos += Math.pow((v - media) / desvioPadrao, 3);
    }
    const assimetria = (n / ((n - 1) * (n - 2))) * somaCubos;
    
    // Curtose
    let somaQuartos = 0;
    for (const v of valores) {
      somaQuartos += Math.pow((v - media) / desvioPadrao, 4);
    }
    const curtose = (n * (n + 1) / ((n - 1) * (n - 2) * (n - 3))) * somaQuartos - 
                    (3 * Math.pow(n - 1, 2) / ((n - 2) * (n - 3)));
    
    // Interpretações
    let interpretacaoAssimetria = '';
    if (Math.abs(assimetria) < 0.5) {
      interpretacaoAssimetria = 'Distribuição aproximadamente simétrica';
    } else if (assimetria > 0.5) {
      interpretacaoAssimetria = 'Assimetria positiva (cauda à direita)';
    } else if (assimetria < -0.5) {
      interpretacaoAssimetria = 'Assimetria negativa (cauda à esquerda)';
    }
    
    let interpretacaoCurtose = '';
    if (Math.abs(curtose) < 0.5) {
      interpretacaoCurtose = 'Mesocúrtica (distribuição normal)';
    } else if (curtose > 0.5) {
      interpretacaoCurtose = 'Leptocúrtica (distribuição mais alongada)';
    } else if (curtose < -0.5) {
      interpretacaoCurtose = 'Platicúrtica (distribuição mais achatada)';
    }
    
    return {
      assimetria,
      interpretacaoAssimetria,
      curtose,
      interpretacaoCurtose
    };
  }
  
  private gerarTabelaFrequenciaNaoAgrupada(
    valores: number[], 
    media: number
  ): TabelaFrequenciaNaoAgrupada[] {
    // Agrupar valores por frequência
    const freqMap = new Map<number, number>();
    valores.forEach(v => {
      freqMap.set(v, (freqMap.get(v) || 0) + 1);
    });
    
    const valoresUnicos = Array.from(freqMap.keys()).sort((a, b) => a - b);
    const total = valores.length;
    
    let freqAcumulada = 0;
    
    return valoresUnicos.map((valor, index) => {
      const fi = freqMap.get(valor) || 0;
      const xiFi = valor * fi;
      const desvio = valor - media;
      const desvioQuadrado = Math.pow(desvio, 2);
      freqAcumulada += fi;
      
      return {
        id: index + 1,
        xi: valor,
        fi,
        xiFi,
        desvio,
        desvioQuadrado,
        freqRelativa: ((fi / total) * 100).toFixed(2) + '%',
        freqAcumulada
      };
    });
  }
  
  private calcularMediana(valores: number[]): number {
    const meio = Math.floor(valores.length / 2);
    if (valores.length % 2 === 0) {
      return (valores[meio - 1] + valores[meio]) / 2;
    } else {
      return valores[meio];
    }
  }
  
  private calcularModa(valores: number[]): number[] | string {
    const freq = new Map<number, number>();
    valores.forEach(v => {
      freq.set(v, (freq.get(v) || 0) + 1);
    });
    
    const maxFreq = Math.max(...freq.values());
    
    if (maxFreq === 1) return 'Amodal';
    
    const modas = Array.from(freq.entries())
      .filter(([_, f]) => f === maxFreq)
      .map(([v]) => v)
      .sort((a, b) => a - b);
    
    if (modas.length === 1) return modas;
    if (modas.length === 2) return modas;
    return 'Multimodal';
  }
  
  private calcularQuartis(valores: number[]): { q1: number; q2: number; q3: number } {
    return {
      q1: this.calcularPercentil(valores, 25),
      q2: this.calcularMediana(valores),
      q3: this.calcularPercentil(valores, 75)
    };
  }
  
  private calcularPercentil(valores: number[], p: number): number {
    if (valores.length === 0) return 0;
    
    const pos = (p / 100) * (valores.length - 1);
    const base = Math.floor(pos);
    const resto = pos - base;
    
    if (base + 1 < valores.length) {
      return valores[base] + resto * (valores[base + 1] - valores[base]);
    } else {
      return valores[base];
    }
  }
  
  private calcularEstatisticasOrdenacao(valores: number[]): EstatisticasOrdenacao {
    const minimo = Math.min(...valores);
    const maximo = Math.max(...valores);
    const q1 = this.calcularPercentil(valores, 25);
    const q3 = this.calcularPercentil(valores, 75);
    const mediana = this.calcularMediana(valores);
    
    const iqr = q3 - q1;
    const limiteInferior = q1 - 1.5 * iqr;
    const limiteSuperior = q3 + 1.5 * iqr;
    
    const outliers = valores.filter(v => v < limiteInferior || v > limiteSuperior);
    
    return {
      minimo,
      maximo,
      primeiroQuartil: q1,
      terceiroQuartil: q3,
      mediana,
      outliers
    };
  }
  
  // ==================== ANÁLISE AGRUPADA ====================
  
  private calcularAgrupada(input: DadosDescritivaInput): ResultadoDescritiva {
    const valores = input.valores;
    const n = valores.length;
    
    // Determinar classes
    let numeroClasses: number;
    let amplitudeClasse: number;
    
    if (input.metodoClasses === 'manual') {
      numeroClasses = input.numeroClasses || Math.ceil(Math.sqrt(n));
      amplitudeClasse = input.amplitudeClasse || 1;
    } else {
      // Regra da raiz quadrada (como no Python)
      numeroClasses = Math.ceil(Math.sqrt(n));
      const min = Math.min(...valores);
      const max = Math.max(...valores);
      const amplitudeTotal = max - min;
      amplitudeClasse = Math.ceil(amplitudeTotal / numeroClasses);
    }
    
    // Gerar classes
    const classes = this.gerarClasses(valores, numeroClasses, amplitudeClasse);
    
    // Calcular estatísticas agrupadas
    const total = n;
    let somaFi = 0;
    let somaXmFi = 0;
    
    classes.forEach(c => {
      somaFi += c.fi;
      somaXmFi += c.xmFi;
    });
    
    const mediaAproximada = somaXmFi / somaFi;
    
    // Calcular desvios
    let somaQuadrados = 0;
    classes.forEach(c => {
      const desvio = c.xm - mediaAproximada;
      const desvioQuadrado = Math.pow(desvio, 2);
      c.desvio = desvio;
      c.desvioQuadrado = desvioQuadrado;
      somaQuadrados += desvioQuadrado * c.fi;
    });
    
    // Medidas de posição aproximadas
    const medidasPosicao = this.calcularMedidasPosicaoAgrupadas(classes, total, mediaAproximada);
    
    // Medidas de dispersão aproximadas
    let variancia: number;
    if (input.tipoDado === 'amostral') {
      variancia = somaQuadrados / (total - 1);
    } else {
      variancia = somaQuadrados / total;
    }
    const desvioPadrao = Math.sqrt(variancia);
    const erroPadrao = desvioPadrao / Math.sqrt(total);
    const coeficienteVariacao = mediaAproximada !== 0 ? (desvioPadrao / Math.abs(mediaAproximada)) * 100 : 0;
    
    const medidasDispersao: MedidasDispersao = {
      amplitude: Math.max(...classes.map(c => c.limiteSuperior)) - Math.min(...classes.map(c => c.limiteInferior)),
      variancia,
      desvioPadrao,
      coeficienteVariacao,
      erroPadrao,
      amplitudeInterquartil: medidasPosicao.quartis.q3 - medidasPosicao.quartis.q1,
      desvioQuartil: (medidasPosicao.quartis.q3 - medidasPosicao.quartis.q1) / 2,
      somaQuadrados
    };
    
    // Tabela de frequência agrupada
    const tabelaFrequencia = this.gerarTabelaFrequenciaAgrupada(classes, total, mediaAproximada);
    
    // Estatísticas de ordenação aproximadas
    const ordenacao: EstatisticasOrdenacao = {
      minimo: Math.min(...valores),
      maximo: Math.max(...valores),
      primeiroQuartil: medidasPosicao.quartis.q1,
      terceiroQuartil: medidasPosicao.quartis.q3,
      mediana: medidasPosicao.mediana,
      outliers: this.identificarOutliersAgrupados(classes, medidasPosicao.quartis.q1, medidasPosicao.quartis.q3)
    };
    
    // Interpretações
    const interpretacoes = {
      posicao: this.interpretarPosicaoAgrupada(medidasPosicao),
      dispersao: this.interpretarDispersaoAgrupada(medidasDispersao, mediaAproximada),
      geral: this.interpretarGeralAgrupada(classes.length, total, mediaAproximada, desvioPadrao)
    };
    
    return {
      tipoDado: input.tipoDado,
      tipoAnalise: 'agrupada',
      n: total,
      medidasPosicao,
      medidasDispersao,
      tabelaFrequencia,
      ordenacao,
      classes: {
        numeroClasses,
        amplitudeClasse,
        classes
      },
      interpretacoes,
      timestamp: new Date()
    };
  }
  
  private gerarClasses(
    valores: number[], 
    k: number, 
    h: number
  ): ClasseAgrupada[] {
    const min = Math.min(...valores);
    const max = Math.max(...valores);
    const classes: ClasseAgrupada[] = [];
    let limiteInferior = min;
    
    for (let i = 0; i < k; i++) {
      const isLastClass = i === k - 1;
      // Última classe: garantir que o limite superior inclua o valor máximo dos dados
      const limiteSuperior = isLastClass
        ? Math.max(limiteInferior + h - 1, max)
        : limiteInferior + h - 1;
      
      // Contar frequência
      const fi = valores.filter(v => v >= limiteInferior && v <= limiteSuperior).length;
      
      // Ponto médio
      const xm = (limiteInferior + limiteSuperior) / 2;
      
      classes.push({
        classe: i + 1,
        limiteInferior,
        limiteSuperior,
        xi: `${limiteInferior} - ${limiteSuperior}`,
        fi,
        xm,
        xmFi: xm * fi,
        desvio: 0,
        desvioQuadrado: 0
      });
      
      limiteInferior = limiteSuperior + 1;
    }
    
    return classes;
  }
  
  private calcularMedidasPosicaoAgrupadas(
    classes: ClasseAgrupada[], 
    total: number,
    media: number
  ): MedidasPosicao {
    // Mediana para dados agrupados
    const metade = total / 2;
    let freqAcumulada = 0;
    let classeMediana: ClasseAgrupada | null = null;
    let freqAnterior = 0;
    
    for (const c of classes) {
      freqAnterior = freqAcumulada;
      freqAcumulada += c.fi;
      if (freqAcumulada >= metade) {
        classeMediana = c;
        break;
      }
    }
    
    let mediana = media;
    if (classeMediana) {
      const amplitude = classeMediana.limiteSuperior - classeMediana.limiteInferior + 1;
      mediana = classeMediana.limiteInferior + 
                ((metade - freqAnterior) / classeMediana.fi) * amplitude;
    }
    
    // Moda para dados agrupados
    let moda: number[] | string;
    const maiorFi = Math.max(...classes.map(c => c.fi));
    const classesModais = classes.filter(c => c.fi === maiorFi);
    
    if (classesModais.length === 1) {
      const classeModal = classesModais[0];
      const amplitude = classeModal.limiteSuperior - classeModal.limiteInferior + 1;
      const index = classes.findIndex(c => c.classe === classeModal.classe);
      
      const freqAnteriorModa = index > 0 ? classes[index - 1].fi : 0;
      const freqPosteriorModa = index < classes.length - 1 ? classes[index + 1].fi : 0;
      
      const delta1 = classeModal.fi - freqAnteriorModa;
      const delta2 = classeModal.fi - freqPosteriorModa;
      
      if (delta1 + delta2 > 0) {
        const modaValor = classeModal.limiteInferior + (delta1 / (delta1 + delta2)) * amplitude;
        moda = [Number(modaValor.toFixed(2))];
      } else {
        moda = [classeModal.xm];
      }
    } else if (classesModais.length > 1) {
      moda = "Múltiplas modas";
    } else {
      moda = "Amodal";
    }
    
    // Quartis
    const q1 = this.calcularPercentilAgrupado(classes, total, 25);
    const q3 = this.calcularPercentilAgrupado(classes, total, 75);
    
    // Decis (aproximados)
    const decis: number[] = [];
    for (let i = 1; i <= 9; i++) {
      decis.push(this.calcularPercentilAgrupado(classes, total, i * 10));
    }
    
    // Percentis
    const percentis = {
      p10: this.calcularPercentilAgrupado(classes, total, 10),
      p25: q1,
      p50: mediana,
      p75: q3,
      p90: this.calcularPercentilAgrupado(classes, total, 90),
      p95: this.calcularPercentilAgrupado(classes, total, 95),
      p99: this.calcularPercentilAgrupado(classes, total, 99)
    };
    
    return {
      media,
      mediana,
      moda,
      quartis: { q1, q2: mediana, q3 },
      decis,
      percentis
    };
  }
  
  private calcularPercentilAgrupado(classes: ClasseAgrupada[], total: number, p: number): number {
    const pos = (p / 100) * total;
    let freqAcumulada = 0;
    
    for (const c of classes) {
      const freqAnterior = freqAcumulada;
      freqAcumulada += c.fi;
      
      if (freqAcumulada >= pos) {
        const amplitude = c.limiteSuperior - c.limiteInferior + 1;
        return c.limiteInferior + ((pos - freqAnterior) / c.fi) * amplitude;
      }
    }
    
    return classes[classes.length - 1]?.limiteSuperior || 0;
  }
  
  private gerarTabelaFrequenciaAgrupada(
    classes: ClasseAgrupada[],
    total: number,
    media: number
  ): TabelaFrequenciaAgrupada[] {
    let freqAcumulada = 0;
    
    return classes.map(c => {
      freqAcumulada += c.fi;
      return {
        classe: c.xi,
        fi: c.fi,
        xm: c.xm,
        xmFi: c.xmFi,
        desvio: c.xm - media,
        desvioQuadrado: Math.pow(c.xm - media, 2),
        freqRelativa: (c.fi / total) * 100,
        freqAcumulada
      };
    });
  }
  
  private identificarOutliersAgrupados(classes: ClasseAgrupada[], q1: number, q3: number): number[] {
    // Para dados agrupados, identificamos outliers baseados nos limites das classes
    const iqr = q3 - q1;
    const limiteInferior = q1 - 1.5 * iqr;
    const limiteSuperior = q3 + 1.5 * iqr;
    
    const outliers: number[] = [];
    
    // Classes inteiras são consideradas outliers se estiverem fora dos limites
    classes.forEach(c => {
      if (c.limiteSuperior < limiteInferior || c.limiteInferior > limiteSuperior) {
        // Adiciona o ponto médio da classe como representante
        outliers.push(c.xm);
      }
    });
    
    return outliers;
  }
  
  // ==================== INTERPRETAÇÕES ====================
  
  private gerarInterpretacoes(
    posicao: MedidasPosicao,
    dispersao: MedidasDispersao,
    forma: MedidasForma,
    tipoDado: string,
    n: number
  ) {
    const interpretacoes = {
      posicao: this.interpretarPosicao(posicao),
      dispersao: this.interpretarDispersao(dispersao, posicao.media),
      forma: this.interpretarForma(forma),
      geral: this.interpretarGeral(posicao, dispersao, forma, tipoDado, n)
    };
    
    return interpretacoes;
  }
  
  private interpretarPosicao(posicao: MedidasPosicao): string {
    let texto = `📊 Medidas de Posição:\n`;
    texto += `• Média: ${posicao.media.toFixed(4)}\n`;
    texto += `• Mediana: ${posicao.mediana.toFixed(4)}\n`;
    texto += `• Moda: ${Array.isArray(posicao.moda) ? posicao.moda.map(m => m.toFixed(4)).join(', ') : posicao.moda}\n`;
    texto += `• Q1 (1º quartil): ${posicao.quartis.q1.toFixed(4)}\n`;
    texto += `• Q3 (3º quartil): ${posicao.quartis.q3.toFixed(4)}\n`;
    
    // Comparação média vs mediana
    const diff = Math.abs(posicao.media - posicao.mediana);
    if (diff < 0.1 * Math.abs(posicao.media)) {
      texto += `\n✅ Média e mediana próximas - distribuição aproximadamente simétrica.`;
    } else if (posicao.media > posicao.mediana) {
      texto += `\n📈 Média > Mediana - assimetria positiva (cauda à direita).`;
    } else {
      texto += `\n📉 Média < Mediana - assimetria negativa (cauda à esquerda).`;
    }
    
    return texto;
  }
  
  private interpretarDispersao(dispersao: MedidasDispersao, media: number): string {
    let texto = `📏 Medidas de Dispersão:\n`;
    texto += `• Amplitude: ${dispersao.amplitude.toFixed(4)}\n`;
    texto += `• Variância: ${dispersao.variancia.toFixed(4)}\n`;
    texto += `• Desvio Padrão: ${dispersao.desvioPadrao.toFixed(4)}\n`;
    texto += `• Coeficiente de Variação: ${dispersao.coeficienteVariacao.toFixed(2)}%\n`;
    texto += `• Erro Padrão: ${dispersao.erroPadrao.toFixed(4)}\n`;
    texto += `• Amplitude Interquartil: ${dispersao.amplitudeInterquartil.toFixed(4)}\n`;
    
    // Interpretação do CV
    if (dispersao.coeficienteVariacao < 15) {
      texto += `\n✅ Baixa dispersão (CV < 15%) - dados homogêneos.`;
    } else if (dispersao.coeficienteVariacao < 30) {
      texto += `\n⚠️ Média dispersão (15% ≤ CV < 30%) - dados moderadamente heterogêneos.`;
    } else {
      texto += `\n🔴 Alta dispersão (CV ≥ 30%) - dados muito heterogêneos.`;
    }
    
    return texto;
  }
  
  private interpretarForma(forma: MedidasForma): string {
    let texto = `📐 Medidas de Forma:\n`;
    texto += `• Assimetria: ${forma.assimetria.toFixed(4)} - ${forma.interpretacaoAssimetria}\n`;
    texto += `• Curtose: ${forma.curtose.toFixed(4)} - ${forma.interpretacaoCurtose}\n`;
    
    return texto;
  }
  
  private interpretarGeral(
    posicao: MedidasPosicao,
    dispersao: MedidasDispersao,
    forma: MedidasForma,
    tipoDado: string,
    n: number
  ): string {
    let texto = `📋 RESUMO ESTATÍSTICO\n`;
    texto += `Tipo de análise: ${tipoDado === 'populacional' ? 'Populacional (n)' : 'Amostral (n-1)'}\n`;
    texto += `Número de observações: ${n}\n\n`;
    
    texto += this.interpretarPosicao(posicao);
    texto += `\n\n${this.interpretarDispersao(dispersao, posicao.media)}`;
    texto += `\n\n${this.interpretarForma(forma)}`;
    
    return texto;
  }
  
  private interpretarPosicaoAgrupada(posicao: MedidasPosicao): string {
    return `📊 Medidas de Posição (aproximadas):\n` +
           `• Média: ${posicao.media.toFixed(4)}\n` +
           `• Mediana: ${posicao.mediana.toFixed(4)}\n` +
           `• Moda: ${Array.isArray(posicao.moda) ? posicao.moda.map(m => m.toFixed(4)).join(', ') : posicao.moda}\n` +
           `• Q1: ${posicao.quartis.q1.toFixed(4)}\n` +
           `• Q3: ${posicao.quartis.q3.toFixed(4)}`;
  }
  
  private interpretarDispersaoAgrupada(dispersao: MedidasDispersao, media: number): string {
    return `📏 Medidas de Dispersão (aproximadas):\n` +
           `• Amplitude: ${dispersao.amplitude.toFixed(4)}\n` +
           `• Variância: ${dispersao.variancia.toFixed(4)}\n` +
           `• Desvio Padrão: ${dispersao.desvioPadrao.toFixed(4)}\n` +
           `• CV: ${dispersao.coeficienteVariacao.toFixed(2)}%`;
  }
  
  private interpretarGeralAgrupada(
    numClasses: number,
    total: number,
    media: number,
    desvio: number
  ): string {
    return `📋 RESUMO ESTATÍSTICO (Dados Agrupados)\n` +
           `Número de classes: ${numClasses}\n` +
           `Total de observações: ${total}\n` +
           `Média aproximada: ${media.toFixed(4)}\n` +
           `Desvio padrão aproximado: ${desvio.toFixed(4)}`;
  }
}