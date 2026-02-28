import { Component, input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MedidasPosicao, MedidasDispersao, MedidasForma } from '../../../../core/interfaces/descritiva.interface';

@Component({
  selector: 'app-medidas-resumo',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="space-y-6">
      <!-- Cards de medidas de posição -->
      <div class="grid grid-cols-1 md:grid-cols-5 gap-4">
        <div class="p-4 bg-primary-500/10 rounded-xl border border-primary-500/20 text-center">
          <div class="text-sm text-gray-400">Média</div>
          <div class="text-2xl font-bold text-white">{{ formatarNumero(medidas()?.media) }}</div>
        </div>
        <div class="p-4 bg-secondary-500/10 rounded-xl border border-secondary-500/20 text-center">
          <div class="text-sm text-gray-400">Mediana</div>
          <div class="text-2xl font-bold text-white">{{ formatarNumero(medidas()?.mediana) }}</div>
        </div>
        <div class="p-4 bg-accent-500/10 rounded-xl border border-accent-500/20 text-center">
          <div class="text-sm text-gray-400">Moda</div>
          <div class="text-2xl font-bold text-white">{{ formatarModa(medidas()?.moda) }}</div>
        </div>
        <div class="p-4 bg-cyan-500/10 rounded-xl border border-cyan-500/20 text-center">
          <div class="text-sm text-gray-400">Q1</div>
          <div class="text-2xl font-bold text-white">{{ formatarNumero(medidas()?.quartis?.q1) }}</div>
        </div>
        <div class="p-4 bg-orange-500/10 rounded-xl border border-orange-500/20 text-center">
          <div class="text-sm text-gray-400">Q3</div>
          <div class="text-2xl font-bold text-white">{{ formatarNumero(medidas()?.quartis?.q3) }}</div>
        </div>
      </div>
      
      <!-- Cards de medidas de dispersão -->
      <div class="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div class="p-4 bg-dark-100/30 rounded-xl border border-white/5">
          <div class="text-sm text-gray-400">Variância</div>
          <div class="text-xl font-bold text-white">{{ formatarNumero(dispersao()?.variancia) }}</div>
        </div>
        <div class="p-4 bg-dark-100/30 rounded-xl border border-white/5">
          <div class="text-sm text-gray-400">Desvio Padrão</div>
          <div class="text-xl font-bold text-white">{{ formatarNumero(dispersao()?.desvioPadrao) }}</div>
        </div>
        <div class="p-4 bg-dark-100/30 rounded-xl border border-white/5">
          <div class="text-sm text-gray-400">CV (%)</div>
          <div class="text-xl font-bold text-white">{{ formatarNumero(dispersao()?.coeficienteVariacao) }}</div>
        </div>
        <div class="p-4 bg-dark-100/30 rounded-xl border border-white/5">
          <div class="text-sm text-gray-400">Amplitude</div>
          <div class="text-xl font-bold text-white">{{ formatarNumero(dispersao()?.amplitude) }}</div>
        </div>
      </div>
      
      <!-- Cards de medidas de forma (quando disponíveis) -->
      @if (forma()) {
        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div class="p-4 bg-dark-100/30 rounded-xl border border-white/5">
            <div class="text-sm text-gray-400">Assimetria</div>
            <div class="text-xl font-bold text-white">{{ formatarNumero(forma()?.assimetria) }}</div>
            <div class="text-xs text-gray-400 mt-1">{{ forma()?.interpretacaoAssimetria }}</div>
          </div>
          <div class="p-4 bg-dark-100/30 rounded-xl border border-white/5">
            <div class="text-sm text-gray-400">Curtose</div>
            <div class="text-xl font-bold text-white">{{ formatarNumero(forma()?.curtose) }}</div>
            <div class="text-xs text-gray-400 mt-1">{{ forma()?.interpretacaoCurtose }}</div>
          </div>
        </div>
      }
      
      <!-- Decis -->
      @if (medidas() && medidas()?.decis) {
        <div class="p-4 bg-dark-100/30 rounded-xl border border-white/5">
          <h5 class="text-white font-semibold mb-3">Decis</h5>
          <div class="grid grid-cols-9 gap-2">
            @for (d of medidas()?.decis!; track $index; let i = $index) {
              <div class="text-center">
                <div class="text-xs text-gray-400">D{{ i + 1 }}</div>
                <div class="text-sm text-white">{{ formatarNumero(d) }}</div>
              </div>
            }
          </div>
        </div>
      }
      
      <!-- Percentis selecionados -->
      @if (medidas() && medidas()?.percentis) {
        <div class="p-4 bg-dark-100/30 rounded-xl border border-white/5">
          <h5 class="text-white font-semibold mb-3">Percentis</h5>
          <div class="grid grid-cols-7 gap-2">
            <div class="text-center">
              <div class="text-xs text-gray-400">P10</div>
              <div class="text-sm text-white">{{ formatarNumero(medidas()?.percentis?.p10) }}</div>
            </div>
            <div class="text-center">
              <div class="text-xs text-gray-400">P25</div>
              <div class="text-sm text-white">{{ formatarNumero(medidas()?.percentis?.p25) }}</div>
            </div>
            <div class="text-center">
              <div class="text-xs text-gray-400">P50</div>
              <div class="text-sm text-white">{{ formatarNumero(medidas()?.percentis?.p50) }}</div>
            </div>
            <div class="text-center">
              <div class="text-xs text-gray-400">P75</div>
              <div class="text-sm text-white">{{ formatarNumero(medidas()?.percentis?.p75) }}</div>
            </div>
            <div class="text-center">
              <div class="text-xs text-gray-400">P90</div>
              <div class="text-sm text-white">{{ formatarNumero(medidas()?.percentis?.p90) }}</div>
            </div>
            <div class="text-center">
              <div class="text-xs text-gray-400">P95</div>
              <div class="text-sm text-white">{{ formatarNumero(medidas()?.percentis?.p95) }}</div>
            </div>
            <div class="text-center">
              <div class="text-xs text-gray-400">P99</div>
              <div class="text-sm text-white">{{ formatarNumero(medidas()?.percentis?.p99) }}</div>
            </div>
          </div>
        </div>
      }
    </div>
  `
})
export class MedidasResumoComponent {
  medidas = input<MedidasPosicao>();
  dispersao = input<MedidasDispersao>();
  forma = input<MedidasForma | undefined>();
  
  formatarNumero(valor: number | undefined): string {
    if (valor === undefined || valor === null || isNaN(valor)) return '-';
    return valor.toFixed(4).replace('.', ',');
  }
  
  formatarModa(moda: number[] | string | undefined): string {
    if (!moda) return '-';
    if (typeof moda === 'string') return moda;
    if (moda.length === 0) return 'Amodal';
    if (moda.length === 1) return this.formatarNumero(moda[0]);
    return moda.map(v => this.formatarNumero(v)).join(', ');
  }
}