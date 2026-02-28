import { Injectable, signal, computed } from '@angular/core';
import { TermoGlossario } from '../interfaces/estatistica.interface';

const TERMOS_GLOSSARIO: TermoGlossario[] = [
  {
    id: 'basico-populacao',
    termo: 'Populacao',
    definicao: 'Conjunto completo de elementos que possuem a caracteristica de interesse do estudo.',
    exemplo: 'Todos os pacientes atendidos por uma clinica em 2025.',
    categoria: 'basico',
    tags: ['conceito', 'base', 'estatistica']
  },
  {
    id: 'basico-amostra',
    termo: 'Amostra',
    definicao: 'Subconjunto da populacao usado para inferir propriedades da populacao.',
    exemplo: '300 pacientes sorteados dentre todos os pacientes de 2025.',
    categoria: 'basico',
    tags: ['conceito', 'inferencia', 'coleta']
  },
  {
    id: 'basico-parametro',
    termo: 'Parametro',
    definicao: 'Medida numerica que descreve uma populacao (ex.: media populacional).',
    categoria: 'basico',
    tags: ['conceito', 'populacao']
  },
  {
    id: 'basico-estatistica',
    termo: 'Estatistica (estimador)',
    definicao: 'Medida numerica calculada na amostra para estimar um parametro populacional.',
    categoria: 'basico',
    tags: ['conceito', 'amostra', 'estimacao']
  },
  {
    id: 'basico-h0',
    termo: 'Hipotese nula (H0)',
    definicao: 'Hipotese de referencia do teste, geralmente representa ausencia de efeito ou diferenca.',
    categoria: 'basico',
    tags: ['hipotese', 'teste']
  },
  {
    id: 'basico-h1',
    termo: 'Hipotese alternativa (H1)',
    definicao: 'Hipotese que representa efeito, diferenca ou associacao e compete com H0.',
    categoria: 'basico',
    tags: ['hipotese', 'teste']
  },
  {
    id: 'basico-nivel-confianca',
    termo: 'Nivel de confianca',
    definicao: 'Probabilidade associada ao procedimento de estimacao (ex.: 95%).',
    formula: 'nivel de confianca = 1 - alfa',
    categoria: 'basico',
    tags: ['confianca', 'alfa', 'inferencia']
  },
  {
    id: 'basico-alfa',
    termo: 'Nivel de significancia (alfa)',
    definicao: 'Probabilidade maxima aceitavel de erro tipo I (rejeitar H0 quando H0 e verdadeira).',
    formula: 'alfa = 1 - nivel de confianca',
    categoria: 'basico',
    tags: ['teste', 'erro tipo i']
  },

  {
    id: 'desc-media',
    termo: 'Media aritmetica',
    definicao: 'Soma de todos os valores dividida pelo numero de observacoes.',
    formula: 'media = (x1 + x2 + ... + xn) / n',
    exemplo: 'Dados 2, 4, 6, 8 -> media = 5.',
    categoria: 'descritiva',
    tags: ['tendencia central', 'media']
  },
  {
    id: 'desc-mediana',
    termo: 'Mediana',
    definicao: 'Valor central dos dados ordenados. Se n for par, e a media dos dois valores centrais.',
    formula: 'n impar: posicao (n+1)/2; n par: media das posicoes n/2 e n/2 + 1',
    categoria: 'descritiva',
    tags: ['tendencia central', 'robusta']
  },
  {
    id: 'desc-moda',
    termo: 'Moda',
    definicao: 'Valor ou valores com maior frequencia no conjunto de dados.',
    categoria: 'descritiva',
    tags: ['tendencia central', 'frequencia']
  },
  {
    id: 'desc-quartis',
    termo: 'Quartis (Q1, Q2, Q3)',
    definicao: 'Pontos que dividem os dados ordenados em quatro partes.',
    formula: 'Q2 = mediana; Q1 = percentil 25; Q3 = percentil 75',
    categoria: 'descritiva',
    tags: ['posicao', 'quartis']
  },
  {
    id: 'desc-decis',
    termo: 'Decis',
    definicao: 'Pontos que dividem os dados em dez partes iguais.',
    formula: 'Dk = percentil (10 x k), para k de 1 ate 9',
    categoria: 'descritiva',
    tags: ['posicao', 'decil']
  },
  {
    id: 'desc-percentil',
    termo: 'Percentil',
    definicao: 'Valor abaixo do qual esta p% dos dados.',
    formula: 'P90 = valor que deixa 90% das observacoes abaixo',
    categoria: 'descritiva',
    tags: ['posicao', 'percentil']
  },
  {
    id: 'desc-amplitude',
    termo: 'Amplitude',
    definicao: 'Diferenca entre o maior e o menor valor observado.',
    formula: 'amplitude = maximo - minimo',
    categoria: 'descritiva',
    tags: ['dispersao']
  },
  {
    id: 'desc-variancia',
    termo: 'Variancia',
    definicao: 'Media dos desvios quadraticos em relacao a media.',
    formula: 'amostral: s^2 = soma[(xi - media)^2] / (n - 1); populacional: sigma^2 = soma[(xi - media)^2] / n',
    categoria: 'descritiva',
    tags: ['dispersao', 'variancia']
  },
  {
    id: 'desc-desvio-padrao',
    termo: 'Desvio padrao',
    definicao: 'Raiz quadrada da variancia; mede a dispersao no mesmo unitario dos dados.',
    formula: 'desvio padrao = raiz(variancia)',
    categoria: 'descritiva',
    tags: ['dispersao']
  },
  {
    id: 'desc-cv',
    termo: 'Coeficiente de variacao (CV)',
    definicao: 'Dispersao relativa em percentual, util para comparar variabilidade entre escalas diferentes.',
    formula: 'CV (%) = (desvio padrao / |media|) x 100',
    categoria: 'descritiva',
    tags: ['dispersao', 'comparacao']
  },
  {
    id: 'desc-erro-padrao',
    termo: 'Erro padrao da media',
    definicao: 'Desvio padrao da distribuicao amostral da media.',
    formula: 'erro padrao = desvio padrao / raiz(n)',
    categoria: 'descritiva',
    tags: ['inferencia', 'dispersao']
  },
  {
    id: 'desc-aiq',
    termo: 'Amplitude interquartil (AIQ)',
    definicao: 'Variacao do miolo da distribuicao entre Q1 e Q3.',
    formula: 'AIQ = Q3 - Q1',
    categoria: 'descritiva',
    tags: ['dispersao', 'quartis']
  },
  {
    id: 'desc-desvio-quartil',
    termo: 'Desvio quartil',
    definicao: 'Metade da amplitude interquartil.',
    formula: 'desvio quartil = (Q3 - Q1) / 2',
    categoria: 'descritiva',
    tags: ['dispersao', 'quartis']
  },
  {
    id: 'desc-assimetria',
    termo: 'Assimetria',
    definicao: 'Mede o grau de inclinacao da distribuicao para esquerda ou direita.',
    formula: 'assimetria > 0: cauda a direita; assimetria < 0: cauda a esquerda; proximo de 0: simetrica',
    categoria: 'descritiva',
    tags: ['forma', 'distribuicao']
  },
  {
    id: 'desc-curtose',
    termo: 'Curtose',
    definicao: 'Mede concentracao central e peso de caudas da distribuicao.',
    formula: 'curtose > 0: leptocurtica; curtose < 0: platicurtica; curtose ~ 0: mesocurtica',
    categoria: 'descritiva',
    tags: ['forma', 'distribuicao']
  },
  {
    id: 'desc-outlier',
    termo: 'Outlier (valor atipico)',
    definicao: 'Observacao muito distante do padrao central dos dados.',
    formula: 'limite inferior = Q1 - 1.5 x AIQ; limite superior = Q3 + 1.5 x AIQ',
    categoria: 'descritiva',
    tags: ['ordenacao', 'boxplot']
  },
  {
    id: 'desc-fi',
    termo: 'Frequencia absoluta (fi)',
    definicao: 'Numero de ocorrencias de um valor ou classe.',
    categoria: 'descritiva',
    tags: ['tabela', 'frequencia']
  },
  {
    id: 'desc-fr',
    termo: 'Frequencia relativa',
    definicao: 'Proporcao da frequencia absoluta em relacao ao total de observacoes.',
    formula: 'frequencia relativa (%) = (fi / n) x 100',
    categoria: 'descritiva',
    tags: ['tabela', 'frequencia']
  },
  {
    id: 'desc-fa',
    termo: 'Frequencia acumulada',
    definicao: 'Soma progressiva das frequencias absolutas ate uma classe ou valor.',
    categoria: 'descritiva',
    tags: ['tabela', 'frequencia']
  },
  {
    id: 'desc-xm',
    termo: 'Ponto medio de classe (Xm)',
    definicao: 'Valor central de um intervalo de classe em dados agrupados.',
    formula: 'Xm = (limite inferior + limite superior) / 2',
    categoria: 'descritiva',
    tags: ['agrupada', 'classes']
  },

  {
    id: 'inf-covariancia',
    termo: 'Covariancia',
    definicao: 'Mede variacao conjunta entre duas variaveis.',
    formula: 'cov(X,Y) = soma[(xi - mediaX) x (yi - mediaY)] / (n - 1)',
    categoria: 'inferencial',
    tags: ['correlacao', 'bivariada']
  },
  {
    id: 'inf-pearson',
    termo: 'Correlacao de Pearson (r)',
    definicao: 'Mede forca e direcao da relacao linear entre duas variaveis quantitativas.',
    formula: 'r = cov(X,Y) / (desvioX x desvioY)',
    exemplo: 'r proximo de 1: relacao linear positiva forte.',
    categoria: 'inferencial',
    tags: ['correlacao', 'linear']
  },
  {
    id: 'inf-spearman',
    termo: 'Correlacao de Spearman (rho)',
    definicao: 'Correlacao por postos (ranks), robusta para nao linearidade monotona.',
    formula: 'rho = 1 - [6 x soma(d_i^2)] / [n x (n^2 - 1)]',
    categoria: 'inferencial',
    tags: ['correlacao', 'nao parametrico']
  },
  {
    id: 'inf-kendall',
    termo: 'Correlacao de Kendall (tau)',
    definicao: 'Baseada em pares concordantes e discordantes.',
    formula: 'tau = (pares concordantes - pares discordantes) / total de pares',
    categoria: 'inferencial',
    tags: ['correlacao', 'nao parametrico']
  },
  {
    id: 'inf-r2',
    termo: 'Coeficiente de determinacao (R2)',
    definicao: 'Proporcao da variacao de Y explicada pelo modelo.',
    formula: 'R2 = 1 - (SQ residuo / SQ total)',
    categoria: 'inferencial',
    tags: ['regressao', 'ajuste']
  },
  {
    id: 'inf-r2-ajustado',
    termo: 'R2 ajustado',
    definicao: 'Versao do R2 que penaliza complexidade do modelo e tamanho amostral.',
    formula: 'R2 ajustado = 1 - [(SQ residuo / gl residuo) / (SQ total / gl total)]',
    categoria: 'inferencial',
    tags: ['regressao', 'ajuste']
  },
  {
    id: 'inf-regressao-linear',
    termo: 'Regressao linear simples',
    definicao: 'Modelo para explicar Y a partir de X com uma reta.',
    formula: 'y estimado = beta0 + beta1 x',
    categoria: 'inferencial',
    tags: ['regressao', 'predicao']
  },
  {
    id: 'inf-beta0',
    termo: 'Intercepto (beta0)',
    definicao: 'Valor esperado de Y quando X = 0.',
    categoria: 'inferencial',
    tags: ['regressao', 'coeficiente']
  },
  {
    id: 'inf-beta1',
    termo: 'Coeficiente angular (beta1)',
    definicao: 'Variacao esperada em Y para cada unidade adicional de X.',
    formula: 'beta1 = SQxy / SQx',
    categoria: 'inferencial',
    tags: ['regressao', 'coeficiente']
  },
  {
    id: 'inf-residuos',
    termo: 'Residuos',
    definicao: 'Diferenca entre valor observado e valor estimado pelo modelo.',
    formula: 'residuo_i = y observado_i - y estimado_i',
    categoria: 'inferencial',
    tags: ['regressao', 'diagnostico']
  },
  {
    id: 'inf-ic',
    termo: 'Intervalo de confianca (IC)',
    definicao: 'Faixa de valores plausiveis para um parametro com determinado nivel de confianca.',
    formula: 'IC = estimativa +- valor critico x erro padrao',
    categoria: 'inferencial',
    tags: ['estimacao', 'precisao']
  },
  {
    id: 'inf-gl',
    termo: 'Graus de liberdade (gl)',
    definicao: 'Quantidade de informacao independente usada no calculo de uma estatistica.',
    categoria: 'inferencial',
    tags: ['modelagem', 'teste']
  },
  {
    id: 'inf-valor-critico',
    termo: 'Valor critico',
    definicao: 'Ponto de corte da distribuicao de referencia para decisao do teste.',
    categoria: 'inferencial',
    tags: ['teste', 'decisao']
  },

  {
    id: 'teste-p-valor',
    termo: 'P-valor',
    definicao: 'Probabilidade de observar resultado tao extremo quanto o obtido, assumindo H0 verdadeira.',
    formula: 'p-valor = P(resultado observado ou mais extremo | H0)',
    categoria: 'testes',
    tags: ['teste de hipotese', 'decisao']
  },
  {
    id: 'teste-z-uma',
    termo: 'Teste Z para uma amostra',
    definicao: 'Compara media amostral com valor de referencia quando distribuicao normal e desvio conhecido/aproximado.',
    formula: 'z = (media amostral - media hipotetica) / erro padrao',
    categoria: 'testes',
    tags: ['parametrico', 'media']
  },
  {
    id: 'teste-t-uma',
    termo: 'Teste t para uma amostra',
    definicao: 'Compara media amostral com valor de referencia quando desvio populacional e desconhecido.',
    formula: 't = (media amostral - media hipotetica) / (desvio amostral / raiz(n))',
    categoria: 'testes',
    tags: ['parametrico', 'media']
  },
  {
    id: 'teste-t-duas',
    termo: 'Teste t para duas amostras independentes',
    definicao: 'Compara medias de dois grupos independentes.',
    formula: 't = (media1 - media2) / erro padrao da diferenca',
    categoria: 'testes',
    tags: ['parametrico', 'comparacao']
  },
  {
    id: 'teste-t-pareado',
    termo: 'Teste t pareado',
    definicao: 'Compara medias de medidas pareadas (antes/depois, pares correspondentes).',
    formula: 't = media das diferencas / (desvio das diferencas / raiz(n))',
    categoria: 'testes',
    tags: ['parametrico', 'pareado']
  },
  {
    id: 'teste-prop-uma',
    termo: 'Teste de proporcao para uma amostra',
    definicao: 'Compara proporcao observada com uma proporcao de referencia.',
    formula: 'z = (p observado - p0) / raiz[p0 x (1-p0) / n]',
    categoria: 'testes',
    tags: ['proporcao', 'z']
  },
  {
    id: 'teste-prop-duas',
    termo: 'Teste de proporcao para duas amostras',
    definicao: 'Compara proporcoes de dois grupos independentes.',
    formula: 'z = (p1 - p2) / erro padrao combinado',
    categoria: 'testes',
    tags: ['proporcao', 'comparacao']
  },
  {
    id: 'teste-qui-independencia',
    termo: 'Teste qui-quadrado de independencia',
    definicao: 'Avalia associacao entre variaveis categoricas em tabela de contingencia.',
    formula: 'chi2 = soma[(observado - esperado)^2 / esperado]',
    categoria: 'testes',
    tags: ['categorica', 'contingencia']
  },
  {
    id: 'teste-anova-um',
    termo: 'ANOVA de um fator',
    definicao: 'Compara medias de tres ou mais grupos independentes.',
    formula: 'F = MQ entre grupos / MQ dentro dos grupos',
    categoria: 'testes',
    tags: ['anova', 'media', 'parametrico']
  },
  {
    id: 'teste-anova-dois',
    termo: 'ANOVA de dois fatores',
    definicao: 'Avalia efeitos de dois fatores e da interacao entre eles.',
    formula: 'F fator A, F fator B e F interacao = MQ efeito / MQ erro',
    categoria: 'testes',
    tags: ['anova', 'fatorial', 'interacao']
  },
  {
    id: 'teste-f',
    termo: 'Estatistica F',
    definicao: 'Razao entre duas variancias (ou quadrados medios).',
    formula: 'F = variancia 1 / variancia 2  ou  F = MQ efeito / MQ erro',
    categoria: 'testes',
    tags: ['anova', 'f', 'variancia']
  },
  {
    id: 'teste-mann-whitney',
    termo: 'Teste de Mann-Whitney',
    definicao: 'Alternativa nao parametrica ao t de duas amostras independentes.',
    categoria: 'testes',
    tags: ['nao parametrico', 'duas amostras']
  },
  {
    id: 'teste-wilcoxon',
    termo: 'Teste de Wilcoxon pareado',
    definicao: 'Alternativa nao parametrica ao t pareado.',
    categoria: 'testes',
    tags: ['nao parametrico', 'pareado']
  },
  {
    id: 'teste-kruskal',
    termo: 'Teste de Kruskal-Wallis',
    definicao: 'Alternativa nao parametrica a ANOVA de um fator para tres ou mais grupos.',
    categoria: 'testes',
    tags: ['nao parametrico', 'anova']
  },
  {
    id: 'teste-tamanho-efeito',
    termo: 'Tamanho de efeito',
    definicao: 'Mede magnitude pratica do efeito, alem da significancia estatistica.',
    categoria: 'testes',
    tags: ['efeito', 'interpretacao']
  },
  {
    id: 'teste-cohen-d',
    termo: 'd de Cohen',
    definicao: 'Tamanho de efeito para diferenca entre medias.',
    formula: 'd = (media1 - media2) / desvio padrao combinado',
    categoria: 'testes',
    tags: ['efeito', 'media']
  },
  {
    id: 'teste-cramer-v',
    termo: 'V de Cramer',
    definicao: 'Tamanho de efeito para associacao em tabelas de contingencia.',
    formula: 'V = raiz[chi2 / (n x minimo(linhas-1, colunas-1))]',
    categoria: 'testes',
    tags: ['efeito', 'categorica']
  },
  {
    id: 'teste-eta2',
    termo: 'Eta-quadrado (eta2)',
    definicao: 'Proporcao da variacao total explicada pelo fator na ANOVA.',
    formula: 'eta2 = SQ entre / SQ total',
    categoria: 'testes',
    tags: ['anova', 'efeito']
  },
  {
    id: 'teste-omega2',
    termo: 'Omega-quadrado (omega2)',
    definicao: 'Estimativa menos viesada do tamanho de efeito em ANOVA.',
    formula: 'omega2 = (SQ entre - gl entre x MQ erro) / (SQ total + MQ erro)',
    categoria: 'testes',
    tags: ['anova', 'efeito']
  },
  {
    id: 'teste-levene',
    termo: 'Teste de Levene',
    definicao: 'Verifica homogeneidade das variancias entre grupos.',
    categoria: 'testes',
    tags: ['pressuposto', 'anova']
  },
  {
    id: 'teste-shapiro',
    termo: 'Teste de Shapiro-Wilk',
    definicao: 'Verifica normalidade dos dados de um grupo.',
    categoria: 'testes',
    tags: ['pressuposto', 'normalidade']
  },
  {
    id: 'teste-tukey',
    termo: 'Teste post-hoc de Tukey (HSD)',
    definicao: 'Compara pares de medias apos ANOVA significativa controlando erro de comparacoes multiplas.',
    categoria: 'testes',
    tags: ['anova', 'post hoc']
  },
  {
    id: 'teste-bonferroni',
    termo: 'Correcao de Bonferroni',
    definicao: 'Ajusta alfa dividindo-o pelo numero de comparacoes.',
    formula: 'alfa ajustado = alfa / numero de comparacoes',
    categoria: 'testes',
    tags: ['post hoc', 'ajuste']
  },
  {
    id: 'teste-scheffe',
    termo: 'Teste de Scheffe',
    definicao: 'Procedimento post-hoc conservador para comparacoes multiplas apos ANOVA.',
    categoria: 'testes',
    tags: ['anova', 'post hoc']
  },
  {
    id: 'teste-dunnett',
    termo: 'Teste de Dunnett',
    definicao: 'Compara varios grupos contra um grupo controle.',
    categoria: 'testes',
    tags: ['anova', 'post hoc', 'controle']
  },
  {
    id: 'teste-lsd',
    termo: 'LSD de Fisher',
    definicao: 'Comparacao post-hoc de medias com menor conservadorismo.',
    categoria: 'testes',
    tags: ['anova', 'post hoc']
  },

  {
    id: 'prob-binomial',
    termo: 'Distribuicao binomial',
    definicao: 'Modela numero de sucessos em n tentativas independentes com probabilidade p de sucesso.',
    formula: 'P(X = k) = C(n,k) x p^k x (1-p)^(n-k)',
    categoria: 'probabilidade',
    tags: ['discreta', 'binomial']
  },
  {
    id: 'prob-poisson',
    termo: 'Distribuicao de Poisson',
    definicao: 'Modela contagem de eventos por intervalo com taxa media lambda.',
    formula: 'P(X = k) = e^(-lambda) x lambda^k / k!',
    categoria: 'probabilidade',
    tags: ['discreta', 'poisson']
  },
  {
    id: 'prob-normal',
    termo: 'Distribuicao normal',
    definicao: 'Distribuicao continua em forma de sino, definida por media e desvio padrao.',
    formula: 'f(x) = [1 / (sigma x raiz(2pi))] x exp( - (x - media)^2 / (2 x sigma^2) )',
    categoria: 'probabilidade',
    tags: ['continua', 'normal']
  },
  {
    id: 'prob-normal-z',
    termo: 'Distribuicao normal padrao (Z)',
    definicao: 'Caso especial da normal com media 0 e desvio padrao 1.',
    formula: 'z = (x - media) / desvio padrao',
    categoria: 'probabilidade',
    tags: ['normal', 'padronizacao']
  },
  {
    id: 'prob-t-student',
    termo: 'Distribuicao t de Student',
    definicao: 'Distribuicao usada em inferencia quando n e pequeno e desvio populacional e desconhecido.',
    categoria: 'probabilidade',
    tags: ['continua', 't']
  },
  {
    id: 'prob-qui',
    termo: 'Distribuicao qui-quadrado',
    definicao: 'Distribuicao de soma de quadrados de variaveis normais padrao.',
    categoria: 'probabilidade',
    tags: ['continua', 'qui-quadrado']
  },
  {
    id: 'prob-f',
    termo: 'Distribuicao F de Snedecor',
    definicao: 'Distribuicao da razao entre qui-quadrados normalizados por seus graus de liberdade.',
    categoria: 'probabilidade',
    tags: ['continua', 'f']
  },
  {
    id: 'prob-exponencial',
    termo: 'Distribuicao exponencial',
    definicao: 'Modela tempo de espera entre eventos de um processo de Poisson.',
    formula: 'f(x) = lambda x e^(-lambda x), para x >= 0',
    categoria: 'probabilidade',
    tags: ['continua', 'exponencial']
  },
  {
    id: 'prob-uniforme',
    termo: 'Distribuicao uniforme continua',
    definicao: 'Todos os valores no intervalo [a,b] possuem mesma densidade.',
    formula: 'f(x) = 1 / (b - a), para a <= x <= b',
    categoria: 'probabilidade',
    tags: ['continua', 'uniforme']
  },
  {
    id: 'prob-geometrica',
    termo: 'Distribuicao geometrica',
    definicao: 'Modela numero de tentativas ate o primeiro sucesso.',
    formula: 'P(X = k) = (1 - p)^(k-1) x p, para k = 1,2,...',
    categoria: 'probabilidade',
    tags: ['discreta', 'geometrica']
  },
  {
    id: 'prob-hiper',
    termo: 'Distribuicao hipergeometrica',
    definicao: 'Modela sucessos em amostragem sem reposicao.',
    formula: 'P(X = k) = [C(K,k) x C(N-K, n-k)] / C(N,n)',
    categoria: 'probabilidade',
    tags: ['discreta', 'hipergeometrica']
  },
  {
    id: 'prob-cdf',
    termo: 'Probabilidade acumulada (CDF)',
    definicao: 'Probabilidade de a variavel assumir valor menor ou igual a x.',
    formula: 'F(x) = P(X <= x)',
    categoria: 'probabilidade',
    tags: ['acumulada', 'cdf']
  },
  {
    id: 'prob-intervalo',
    termo: 'Probabilidade em intervalo',
    definicao: 'Probabilidade de X cair entre dois valores.',
    formula: 'P(a <= X <= b) = F(b) - F(a)',
    categoria: 'probabilidade',
    tags: ['intervalo', 'cdf']
  },
  {
    id: 'prob-quantil',
    termo: 'Quantil (funcao inversa)',
    definicao: 'Valor x correspondente a uma probabilidade acumulada p.',
    formula: 'quantil p = F^-1(p)',
    categoria: 'probabilidade',
    tags: ['inversa', 'quantil']
  },
  {
    id: 'prob-valor-esperado',
    termo: 'Valor esperado',
    definicao: 'Media teorica da variavel aleatoria sob a distribuicao assumida.',
    categoria: 'probabilidade',
    tags: ['media teorica', 'distribuicao']
  }
];

@Injectable({
  providedIn: 'root'
})
export class GlossaryService {
  private readonly termosSource = signal<TermoGlossario[]>(TERMOS_GLOSSARIO);
  private searchTermSource = signal<string>('');
  private categoriaFiltroSource = signal<string>('todos');
  private termoSelecionadoSource = signal<TermoGlossario | null>(null);

  readonly termos = this.termosSource.asReadonly();
  readonly searchTerm = this.searchTermSource.asReadonly();
  readonly categoriaFiltro = this.categoriaFiltroSource.asReadonly();
  readonly termoSelecionado = this.termoSelecionadoSource.asReadonly();

  readonly categorias = computed(() => {
    const categorias = new Set(this.termosSource().map(t => t.categoria));
    return ['todos', ...Array.from(categorias)];
  });

  readonly filteredTermos = computed(() => {
    let termos = this.termosSource();
    const search = this.searchTermSource().toLowerCase().trim();
    const categoria = this.categoriaFiltroSource();

    if (categoria !== 'todos') {
      termos = termos.filter(t => t.categoria === categoria);
    }

    if (search) {
      termos = termos.filter(t =>
        t.termo.toLowerCase().includes(search) ||
        t.definicao.toLowerCase().includes(search) ||
        (t.formula?.toLowerCase().includes(search) ?? false) ||
        t.tags.some(tag => tag.toLowerCase().includes(search))
      );
    }

    return termos;
  });

  readonly termosPorCategoria = computed(() => {
    const grupos: Record<string, TermoGlossario[]> = {};
    this.filteredTermos().forEach(termo => {
      if (!grupos[termo.categoria]) {
        grupos[termo.categoria] = [];
      }
      grupos[termo.categoria].push(termo);
    });
    return grupos;
  });

  setSearchTerm(term: string): void {
    this.searchTermSource.set(term);
  }

  setCategoriaFiltro(categoria: string): void {
    this.categoriaFiltroSource.set(categoria);
  }

  selectTermo(termo: TermoGlossario | null): void {
    this.termoSelecionadoSource.set(termo);
  }

  getTermoById(id: string): TermoGlossario | undefined {
    return this.termosSource().find(t => t.id === id);
  }

  getTermosRelacionados(termo: TermoGlossario, max: number = 5): TermoGlossario[] {
    return this.termosSource()
      .filter(t => t.id !== termo.id && t.categoria === termo.categoria)
      .slice(0, max);
  }
}
