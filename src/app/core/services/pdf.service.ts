import { Injectable } from '@angular/core';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { ResultadoCalculo, TermoGlossario } from '../interfaces/estatistica.interface';

@Injectable({
  providedIn: 'root'
})
export class PdfService {

  async gerarRelatorioResultados(
    resultados: ResultadoCalculo, 
    termos: TermoGlossario[],
    incluirGraficos: boolean = true
  ): Promise<void> {
    const doc = new jsPDF({
      orientation: 'portrait',
      unit: 'mm',
      format: 'a4'
    });

    // Configurações de estilo
    const primaryColor = [14, 165, 233]; // primary-500
    const secondaryColor = [217, 70, 239]; // secondary-500
    const accentColor = [16, 185, 129]; // accent-500

    // Cabeçalho
    doc.setFillColor(15, 23, 42); // dark-300
    doc.rect(0, 0, 210, 40, 'F');
    
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(24);
    doc.setFont('helvetica', 'bold');
    doc.text('Statistica Pro', 105, 20, { align: 'center' });
    
    doc.setFontSize(12);
    doc.setFont('helvetica', 'normal');
    doc.text('Relatório de Análise Estatística', 105, 30, { align: 'center' });

    // Data e hora
    doc.setTextColor(100, 116, 139);
    doc.setFontSize(10);
    doc.text(`Gerado em: ${new Date().toLocaleString('pt-BR')}`, 20, 50);

    let yPos = 60;

    // Informações dos dados
    doc.setTextColor(15, 23, 42);
    doc.setFontSize(14);
    doc.setFont('helvetica', 'bold');
    doc.text('Dados Analisados', 20, yPos);
    yPos += 10;

    const dados = resultados.dadosOriginais;
    doc.setFontSize(11);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(51, 65, 85);
    
    if (dados.valores.length > 0) {
      doc.text(`Número de observações: ${dados.valores.length}`, 25, yPos);
      yPos += 7;
      doc.text(`Mínimo: ${Math.min(...dados.valores).toFixed(4)}`, 25, yPos);
      yPos += 7;
      doc.text(`Máximo: ${Math.max(...dados.valores).toFixed(4)}`, 25, yPos);
      yPos += 7;
      doc.text(`Soma: ${dados.valores.reduce((a,b) => a + b, 0).toFixed(4)}`, 25, yPos);
      yPos += 15;
    }

    // Resultados dos cálculos
    doc.setTextColor(primaryColor[0], primaryColor[1], primaryColor[2]);
    doc.setFontSize(16);
    doc.setFont('helvetica', 'bold');
    doc.text('Resultados', 20, yPos);
    yPos += 10;

    for (const retorno of resultados.retornos) {
      const resultado = resultados.resultados[retorno];
      if (!resultado) continue;

      doc.setTextColor(secondaryColor[0], secondaryColor[1], secondaryColor[2]);
      doc.setFontSize(14);
      doc.setFont('helvetica', 'bold');
      
      let titulo = '';
      switch (retorno) {
        case 'medidasPosicao': titulo = 'Medidas de Posição'; break;
        case 'medidasDispersao': titulo = 'Medidas de Dispersão'; break;
        case 'assimetriaCurtose': titulo = 'Assimetria e Curtose'; break;
        case 'correlacaoPearson': titulo = 'Correlação de Pearson'; break;
        case 'regressaoLinear': titulo = 'Regressão Linear'; break;
      }
      
      doc.text(titulo, 20, yPos);
      yPos += 10;

      // Tabela de resultados
      const tableData: any[] = [];
      const tableHeaders: string[] = ['Medida', 'Valor'];

      if (retorno === 'medidasPosicao') {
        tableData.push(
          ['Média', resultado.media],
          ['Mediana', resultado.mediana],
          ['Moda', resultado.moda.join(', ')],
          ['Q1 (1º Quartil)', resultado.quartis.q1],
          ['Q2 (2º Quartil)', resultado.quartis.q2],
          ['Q3 (3º Quartil)', resultado.quartis.q3],
          ['Mínimo', resultado.minimo],
          ['Máximo', resultado.maximo]
        );
      } else if (retorno === 'medidasDispersao') {
        tableData.push(
          ['Variância', resultado.variancia],
          ['Desvio Padrão', resultado.desvioPadrao],
          ['Amplitude', resultado.amplitude],
          ['Amplitude Interquartil', resultado.amplitudeInterquartil],
          ['Coeficiente de Variação', `${resultado.coeficienteVariacao}%`],
          ['Erro Padrão', resultado.erroPadrao]
        );
      } else if (retorno === 'assimetriaCurtose') {
        tableData.push(
          ['Assimetria (Skewness)', resultado.assimetria],
          ['Interpretação da Assimetria', resultado.interpretacaoAssimetria],
          ['Curtose', resultado.curtose],
          ['Interpretação da Curtose', resultado.interpretacaoCurtose]
        );
      } else if (retorno === 'correlacaoPearson') {
        tableData.push(
          ['Coeficiente de Correlação (r)', resultado.coeficiente],
          ['P-valor', resultado.pValor],
          ['Força da Correlação', resultado.forcaCorrelacao],
          ['Interpretação', resultado.interpretacao]
        );
      } else if (retorno === 'regressaoLinear') {
        tableData.push(
          ['Coeficiente Angular (β₁)', resultado.coeficienteAngular],
          ['Intercepto (β₀)', resultado.intercepto],
          ['R²', resultado.rQuadrado],
          ['R² Ajustado', resultado.rQuadradoAjustado],
          ['Equação', resultado.equacao]
        );
      }

      autoTable(doc, {
        startY: yPos,
        head: [tableHeaders],
        body: tableData,
        theme: 'striped',
        headStyles: {
          fillColor: [14, 165, 233],
          textColor: 255,
          fontStyle: 'bold'
        },
        styles: {
          fontSize: 10,
          cellPadding: 3
        },
        columnStyles: {
          0: { fontStyle: 'bold', cellWidth: 70 },
          1: { cellWidth: 70 }
        }
      });

      yPos = (doc as any).lastAutoTable.finalY + 15;
    }

    // Glossário de termos utilizados
    if (termos.length > 0) {
      if (yPos > 250) {
        doc.addPage();
        yPos = 20;
      }

      doc.setTextColor(accentColor[0], accentColor[1], accentColor[2]);
      doc.setFontSize(16);
      doc.setFont('helvetica', 'bold');
      doc.text('Glossário de Termos', 20, yPos);
      yPos += 10;

      const glossaryData = termos.map(t => [t.termo, t.definicao]);

      autoTable(doc, {
        startY: yPos,
        head: [['Termo', 'Definição']],
        body: glossaryData,
        theme: 'striped',
        headStyles: {
          fillColor: [16, 185, 129],
          textColor: 255,
          fontStyle: 'bold'
        },
        styles: {
          fontSize: 9,
          cellPadding: 3
        },
        columnStyles: {
          0: { fontStyle: 'bold', cellWidth: 50 },
          1: { cellWidth: 120 }
        }
      });
    }

    // Rodapé
    const pageCount = doc.getNumberOfPages();
    for (let i = 1; i <= pageCount; i++) {
      doc.setPage(i);
      doc.setFontSize(8);
      doc.setTextColor(156, 163, 175);
      doc.text(
        `Statistica Pro - Relatório gerado em ${new Date().toLocaleDateString('pt-BR')} | Página ${i} de ${pageCount}`,
        105,
        287,
        { align: 'center' }
      );
    }

    // Salvar PDF
    doc.save(`relatorio_estatistico_${new Date().getTime()}.pdf`);
  }
}