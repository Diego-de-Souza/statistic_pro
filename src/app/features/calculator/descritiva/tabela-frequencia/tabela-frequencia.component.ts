import { Component, input, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TabelaFrequenciaNaoAgrupada, TabelaFrequenciaAgrupada } from '../../../../core/interfaces/descritiva.interface';

@Component({
  selector: 'app-tabela-frequencia',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="space-y-4">
      <!-- Versão Desktop: Tabela normal (escondida no mobile) -->
      @if (tipo() === 'naoAgrupada') {
        <!-- Versão Desktop -->
        <div class="hidden md:block overflow-x-auto">
          <table class="w-full text-left">
            <thead>
              <tr class="border-b border-white/10">
                <th class="pb-2 text-gray-400">i</th>
                <th class="pb-2 text-gray-400">Valor (Xi)</th>
                <th class="pb-2 text-gray-400">fi</th>
                <th class="pb-2 text-gray-400">Xi*fi</th>
                <th class="pb-2 text-gray-400">(Xi - X̄)</th>
                <th class="pb-2 text-gray-400">(Xi - X̄)²</th>
                <th class="pb-2 text-gray-400">Freq. Rel.</th>
                <th class="pb-2 text-gray-400">Freq. Acum.</th>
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

        <!-- Versão Mobile: Cards em grid -->
        <div class="grid grid-cols-1 gap-3 md:hidden">
          @for (linha of dadosNaoAgrupados(); track linha.id) {
            <div class="bg-dark-100/30 rounded-lg border border-white/5 p-3">
              <div class="flex justify-between items-center mb-2 pb-1 border-b border-white/10">
                <span class="text-primary-400 font-semibold">i = {{ linha.id }}</span>
                <span class="text-white font-bold">Xi = {{ formatarNumero(linha.xi) }}</span>
              </div>
              <div class="grid grid-cols-2 gap-2 text-sm">
                <div>
                  <span class="text-gray-400">fi:</span>
                  <span class="text-white ml-1">{{ linha.fi }}</span>
                </div>
                <div>
                  <span class="text-gray-400">Xi*fi:</span>
                  <span class="text-white ml-1">{{ formatarNumero(linha.xiFi) }}</span>
                </div>
                <div>
                  <span class="text-gray-400">(Xi - X̄):</span>
                  <span class="text-white ml-1">{{ formatarNumero(linha.desvio) }}</span>
                </div>
                <div>
                  <span class="text-gray-400">(Xi - X̄)²:</span>
                  <span class="text-white ml-1">{{ formatarNumero(linha.desvioQuadrado) }}</span>
                </div>
                <div>
                  <span class="text-gray-400">Freq. Rel.:</span>
                  <span class="text-white ml-1">{{ linha.freqRelativa }}</span>
                </div>
                <div>
                  <span class="text-gray-400">Freq. Acum.:</span>
                  <span class="text-white ml-1">{{ linha.freqAcumulada }}</span>
                </div>
              </div>
            </div>
          }
          
          <!-- Total no mobile -->
          <div class="bg-primary-500/10 rounded-lg border border-primary-500/20 p-3">
            <div class="grid grid-cols-2 gap-2">
              <div>
                <span class="text-gray-400">Total fi:</span>
                <span class="text-white ml-1 font-bold">{{ totalFrequencias() }}</span>
              </div>
              <div>
                <span class="text-gray-400">Total Xi*fi:</span>
                <span class="text-white ml-1 font-bold">{{ formatarNumero(totalXiFi()) }}</span>
              </div>
            </div>
          </div>
        </div>
      }
      
      <!-- Tabela para dados agrupados -->
      @if (tipo() === 'agrupada') {
        <!-- Versão Desktop -->
        <div class="hidden md:block overflow-x-auto">
          <table class="w-full text-left">
            <thead>
              <tr class="border-b border-white/10">
                <th class="pb-2 text-gray-400">i</th>
                <th class="pb-2 text-gray-400">Classes</th>
                <th class="pb-2 text-gray-400">fi</th>
                <th class="pb-2 text-gray-400">Xm</th>
                <th class="pb-2 text-gray-400">Xm*fi</th>
                <th class="pb-2 text-gray-400">(Xm - X̄)</th>
                <th class="pb-2 text-gray-400">(Xm - X̄)²</th>
                <th class="pb-2 text-gray-400">Freq. Rel.</th>
                <th class="pb-2 text-gray-400">Freq. Acum.</th>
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
                <td class="pt-2 text-gray-400" colspan="6"></td>
              </tr>
            </tfoot>
          </table>
        </div>

        <!-- Versão Mobile: Cards em grid -->
        <div class="grid grid-cols-1 gap-3 md:hidden">
          @for (linha of dadosAgrupados(); track linha.classe; let i = $index) {
            <div class="bg-dark-100/30 rounded-lg border border-white/5 p-3">
              <div class="flex justify-between items-center mb-2 pb-1 border-b border-white/10">
                <span class="text-primary-400 font-semibold">{{ i + 1 }}ª Classe</span>
                <span class="text-white font-bold">{{ linha.classe }}</span>
              </div>
              <div class="grid grid-cols-2 gap-2 text-sm">
                <div>
                  <span class="text-gray-400">fi:</span>
                  <span class="text-white ml-1">{{ linha.fi }}</span>
                </div>
                <div>
                  <span class="text-gray-400">Xm:</span>
                  <span class="text-white ml-1">{{ formatarNumero(linha.xm) }}</span>
                </div>
                <div>
                  <span class="text-gray-400">Xm*fi:</span>
                  <span class="text-white ml-1">{{ formatarNumero(linha.xmFi) }}</span>
                </div>
                <div>
                  <span class="text-gray-400">(Xm - X̄):</span>
                  <span class="text-white ml-1">{{ formatarNumero(linha.desvio) }}</span>
                </div>
                <div>
                  <span class="text-gray-400">(Xm - X̄)²:</span>
                  <span class="text-white ml-1">{{ formatarNumero(linha.desvioQuadrado) }}</span>
                </div>
                <div>
                  <span class="text-gray-400">Freq. Rel.:</span>
                  <span class="text-white ml-1">{{ linha.freqRelativa.toFixed(2) }}%</span>
                </div>
                <div>
                  <span class="text-gray-400">Freq. Acum.:</span>
                  <span class="text-white ml-1">{{ linha.freqAcumulada }}</span>
                </div>
              </div>
            </div>
          }
          
          <!-- Total no mobile -->
          <div class="bg-primary-500/10 rounded-lg border border-primary-500/20 p-3">
            <div>
              <span class="text-gray-400">Total de frequências:</span>
              <span class="text-white ml-1 font-bold">{{ totalFrequencias() }}</span>
            </div>
          </div>
        </div>
      }
    </div>
  `
})
export class TabelaFrequenciaComponent {
  // ... seus inputs existentes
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