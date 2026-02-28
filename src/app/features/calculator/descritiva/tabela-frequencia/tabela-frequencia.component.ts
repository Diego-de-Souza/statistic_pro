import { Component, input, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TabelaFrequenciaNaoAgrupada, TabelaFrequenciaAgrupada } from '../../../../core/interfaces/descritiva.interface';

@Component({
  selector: 'app-tabela-frequencia',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="space-y-4">
      <!-- Tabela para dados não agrupados -->
      @if (tipo() === 'naoAgrupada') {
        <div class="overflow-x-auto">
          <table class="w-full text-left">
            <thead>
              <tr class="border-b border-white/10">
                <th class="pb-2 text-gray-400">i</th>
                <th class="pb-2 text-gray-400">Valor (Xi)</th>
                <th class="pb-2 text-gray-400">fi</th>
                <th class="pb-2 text-gray-400">Xi*fi</th>
                <th class="pb-2 text-gray-400">(Xi - X̄)</th>
                <th class="pb-2 text-gray-400">(Xi - X̄)²</th>
                <th class="pb-2 text-gray-400">Freq. Relativa</th>
                <th class="pb-2 text-gray-400">Freq. Acumulada</th>
              </tr>
            </thead>
            <tbody>
              @for (linha of dadosNaoAgrupados(); track linha.id) {
                <tr class="border-b border-white/5">
                  <td class="py-2 text-white">{{ linha.id }}</td>
                  <td class="py-2 text-white">{{ formatarNumero(linha.xi) }}</td>
                  <td class="py-2 text-white">{{ linha.fi }}</td>
                  <td class="py-2 text-white">{{ formatarNumero(linha.xiFi) }}</td>
                  <td class="py-2 text-white">{{ formatarNumero(linha.desvio) }}</td>
                  <td class="py-2 text-white">{{ formatarNumero(linha.desvioQuadrado) }}</td>
                  <td class="py-2 text-white">{{ linha.freqRelativa }}</td>
                  <td class="py-2 text-white">{{ linha.freqAcumulada }}</td>
                </tr>
              }
            </tbody>
            <tfoot class="border-t border-white/10">
              <tr>
                <td class="pt-2 text-gray-400" colspan="2">Total</td>
                <td class="pt-2 text-white">{{ totalFrequencias() }}</td>
                <td class="pt-2 text-white">{{ formatarNumero(totalXiFi()) }}</td>
                <td class="pt-2 text-gray-400" colspan="4"></td>
              </tr>
            </tfoot>
          </table>
        </div>
      }
      
      <!-- Tabela para dados agrupados -->
      @if (tipo() === 'agrupada') {
        <div class="overflow-x-auto">
          <table class="w-full text-left">
            <thead>
              <tr class="border-b border-white/10">
                <th class="pb-2 text-gray-400">i</th>
                <th class="pb-2 text-gray-400">Classes (Xi)</th>
                <th class="pb-2 text-gray-400">fi</th>
                <th class="pb-2 text-gray-400">Xm</th>
                <th class="pb-2 text-gray-400">Xm*fi</th>
                <th class="pb-2 text-gray-400">(Xm - X̄)</th>
                <th class="pb-2 text-gray-400">(Xm - X̄)²</th>
                <th class="pb-2 text-gray-400">Freq. Relativa</th>
                <th class="pb-2 text-gray-400">Freq. Acumulada</th>
              </tr>
            </thead>
            <tbody>
              @for (linha of dadosAgrupados(); track linha.classe; let i = $index) {
                <tr class="border-b border-white/5">
                  <td class="py-2 text-white">{{ i + 1 }}</td>
                  <td class="py-2 text-white">{{ linha.classe }}</td>
                  <td class="py-2 text-white">{{ linha.fi }}</td>
                  <td class="py-2 text-white">{{ formatarNumero(linha.xm) }}</td>
                  <td class="py-2 text-white">{{ formatarNumero(linha.xmFi) }}</td>
                  <td class="py-2 text-white">{{ formatarNumero(linha.desvio) }}</td>
                  <td class="py-2 text-white">{{ formatarNumero(linha.desvioQuadrado) }}</td>
                  <td class="py-2 text-white">{{ linha.freqRelativa.toFixed(2) }}%</td>
                  <td class="py-2 text-white">{{ linha.freqAcumulada }}</td>
                </tr>
              }
            </tbody>
            <tfoot class="border-t border-white/10">
              <tr>
                <td class="pt-2 text-gray-400" colspan="2">Total</td>
                <td class="pt-2 text-white">{{ totalFrequencias() }}</td>
                <td class="pt-2 text-gray-400" colspan="2"></td>
                <td class="pt-2 text-gray-400" colspan="4"></td>
              </tr>
            </tfoot>
          </table>
        </div>
      }
    </div>
  `
})
export class TabelaFrequenciaComponent {
  tipo = input<'naoAgrupada' | 'agrupada'>('naoAgrupada');
  dadosNaoAgrupados = input<TabelaFrequenciaNaoAgrupada[]>([]);
  dadosAgrupados = input<TabelaFrequenciaAgrupada[]>([]);
  
  totalFrequencias = computed(() => {
    if (this.tipo() === 'naoAgrupada') {
      return this.dadosNaoAgrupados().reduce((sum, item) => sum + item.fi, 0);
    } else {
      return this.dadosAgrupados().reduce((sum, item) => sum + item.fi, 0);
    }
  });
  
  totalXiFi = computed(() => {
    if (this.tipo() === 'naoAgrupada') {
      return this.dadosNaoAgrupados().reduce((sum, item) => sum + item.xiFi, 0);
    } else {
      return this.dadosAgrupados().reduce((sum, item) => sum + item.xmFi, 0);
    }
  });
  
  formatarNumero(valor: number | undefined): string {
    if (valor === undefined || valor === null || isNaN(valor)) return '-';
    return valor.toFixed(4).replace('.', ',');
  }
}