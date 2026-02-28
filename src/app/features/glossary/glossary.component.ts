import { Component, inject, signal, computed, AfterViewInit, ViewChild, ElementRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { GlossaryService } from '../../core/services/glossary.service';
import { Router } from '@angular/router';
import { AnimateOnScrollDirective } from '../../shared/directives/animate-on-scroll.directive';

@Component({
  selector: 'app-glossary',
  standalone: true,
  imports: [CommonModule, FormsModule, AnimateOnScrollDirective],
  template: `
    <div class="min-h-screen">
      <!-- Header -->
      <header class="glass-card sticky top-0 z-50 p-4">
        <div class="max-w-7xl mx-auto flex items-center justify-between">
          <div class="flex items-center gap-4">
            <button
              class="p-2 hover:bg-white/10 rounded-xl transition-colors"
              (click)="router.navigate(['/'])"
            >
              <svg class="w-6 h-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10 19l-7-7m0 0l7-7m-7 7h18" />
              </svg>
            </button>
            <h1 class="text-2xl font-bold gradient-text">Glossário Estatístico</h1>
          </div>

          <!-- Barra de pesquisa -->
          <div class="flex-1 max-w-md mx-4">
            <div class="relative">
              <input
                type="text"
                [ngModel]="searchTerm()"
                (ngModelChange)="glossaryService.setSearchTerm($event)"
                placeholder="Pesquisar termos..."
                class="w-full px-4 py-2 pl-10 bg-dark-100/50 border border-white/10 rounded-xl text-white placeholder-gray-500 focus:outline-none focus:border-primary-500 transition-colors"
              >
              <svg class="w-5 h-5 text-gray-400 absolute left-3 top-1/2 transform -translate-y-1/2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
            </div>
          </div>

          <!-- Filtro por categoria -->
          <select
            [ngModel]="categoriaFiltro()"
            (ngModelChange)="glossaryService.setCategoriaFiltro($event)"
            class="px-4 py-2 bg-dark-100/50 border border-white/10 rounded-xl text-white focus:outline-none focus:border-primary-500 transition-colors"
          >
            @for (cat of categorias(); track cat) {
              <option [value]="cat" class="bg-dark-200">
                {{ cat === 'todos' ? 'Todas categorias' : cat }}
              </option>
            }
          </select>
        </div>
      </header>

      <!-- Conteúdo principal -->
      <main class="max-w-7xl mx-auto px-4 py-8">
        <!-- Estatísticas -->
        <div class="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
          <div class="glass-card p-4 text-center">
            <div class="text-3xl font-bold gradient-text">{{ totalTermos() }}</div>
            <div class="text-gray-400">Termos no glossário</div>
          </div>
          <div class="glass-card p-4 text-center">
            <div class="text-3xl font-bold gradient-text">{{ categoriasAtivas() }}</div>
            <div class="text-gray-400">Categorias</div>
          </div>
          <div class="glass-card p-4 text-center">
            <div class="text-3xl font-bold gradient-text">{{ termosFiltrados() }}</div>
            <div class="text-gray-400">Termos na busca</div>
          </div>
        </div>

        <!-- Grid de termos por categoria -->
        @for (categoria of categoriasAtivasList(); track categoria) {
          <section class="mb-12">
            <h2 class="text-2xl font-bold text-white mb-6 capitalize border-b border-white/10 pb-2">
              {{ categoria }}
            </h2>

            <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              @for (termo of termosPorCategoria()[categoria]; track termo.id) {
                <div
                  class="glass-card p-6 hover-lift hover-glow cursor-pointer transition-all duration-300"
                  (click)="glossaryService.selectTermo(termo)"
                  appAnimateOnScroll
                  animation="scale-in"
                >
                  <div class="flex items-start justify-between mb-4">
                    <h3 class="text-xl font-bold text-white">{{ termo.termo }}</h3>
                    <span class="px-2 py-1 text-xs rounded-full bg-primary-500/20 text-primary-300">
                      {{ termo.categoria }}
                    </span>
                  </div>

                  <p class="text-gray-400 text-sm mb-4">{{ termo.definicao }}</p>

                  @if (termo.formula) {
                    <div class="p-3 bg-dark-100/50 rounded-lg text-sm text-primary-200 leading-relaxed whitespace-pre-line mb-3">
                      {{ termo.formula }}
                    </div>
                  }

                  <div class="flex flex-wrap gap-2 mt-4">
                    @for (tag of termo.tags; track tag) {
                      <span class="px-2 py-1 text-xs bg-white/5 rounded-full text-gray-400">
                        #{{ tag }}
                      </span>
                    }
                  </div>
                </div>
              }
            </div>
          </section>
        }

        <!-- Nenhum resultado -->
        @if (filteredTermos().length === 0) {
          <div class="text-center py-12">
            <div class="text-6xl mb-4">🔍</div>
            <h3 class="text-2xl font-bold text-white mb-2">Nenhum termo encontrado</h3>
            <p class="text-gray-400">Tente buscar por outras palavras ou categorias</p>
          </div>
        }
      </main>

      <!-- Modal de detalhe do termo -->
      @if (termoSelecionado(); as termo) {
        <div class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
          <div class="glass-card max-w-2xl w-full max-h-[80vh] overflow-y-auto">
            <div class="p-8">
              <div class="flex items-start justify-between mb-6">
                <div>
                  <h2 class="text-3xl font-bold text-white mb-2">{{ termo.termo }}</h2>
                  <span class="px-3 py-1 text-sm rounded-full bg-primary-500/20 text-primary-300">
                    {{ termo.categoria }}
                  </span>
                </div>
                <button
                  class="p-2 hover:bg-white/10 rounded-xl transition-colors"
                  (click)="glossaryService.selectTermo(null)"
                >
                  <svg class="w-6 h-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>

              <div class="space-y-6">
                <div>
                  <h3 class="text-lg font-semibold text-primary-400 mb-2">Definição</h3>
                  <p class="text-gray-300">{{ termo.definicao }}</p>
                </div>

                @if (termo.formula) {
                  <div>
                    <h3 class="text-lg font-semibold text-primary-400 mb-2">Formula (leitura)</h3>
                    <div class="p-4 bg-dark-100/50 rounded-xl text-primary-200 leading-relaxed whitespace-pre-line">
                      {{ termo.formula }}
                    </div>
                  </div>
                }

                @if (termo.exemplo) {
                  <div>
                    <h3 class="text-lg font-semibold text-primary-400 mb-2">Exemplo</h3>
                    <div class="p-4 bg-dark-100/50 rounded-xl text-gray-300">
                      {{ termo.exemplo }}
                    </div>
                  </div>
                }

                <div>
                  <h3 class="text-lg font-semibold text-primary-400 mb-2">Tags</h3>
                  <div class="flex flex-wrap gap-2">
                    @for (tag of termo.tags; track tag) {
                      <span class="px-3 py-1 text-sm bg-white/5 rounded-full text-gray-300">
                        #{{ tag }}
                      </span>
                    }
                  </div>
                </div>
              </div>

              <div class="mt-8 flex justify-end">
                <button
                  class="px-6 py-3 bg-gradient-to-r from-primary-500 to-secondary-500 rounded-xl font-semibold text-white"
                  (click)="glossaryService.selectTermo(null)"
                >
                  Fechar
                </button>
              </div>
            </div>
          </div>
        </div>
      }
    </div>
  `
})
export class GlossaryComponent {
  glossaryService = inject(GlossaryService);
  router = inject(Router);

  // Signals do serviço
  filteredTermos = this.glossaryService.filteredTermos;
  termosPorCategoria = this.glossaryService.termosPorCategoria;
  categorias = this.glossaryService.categorias;
  searchTerm = this.glossaryService.searchTerm;
  categoriaFiltro = this.glossaryService.categoriaFiltro;
  termoSelecionado = this.glossaryService.termoSelecionado;

  // Computed signals para estatísticas
  totalTermos = computed(() => this.glossaryService.termos().length);
  termosFiltrados = computed(() => this.filteredTermos().length);
  categoriasAtivas = computed(() => Object.keys(this.termosPorCategoria()).length);
  categoriasAtivasList = computed(() => Object.keys(this.termosPorCategoria()));
}
