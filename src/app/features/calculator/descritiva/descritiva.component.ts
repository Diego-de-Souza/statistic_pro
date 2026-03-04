import { 
    Component, 
    signal, 
    computed, 
    inject, 
    OnInit 
  } from '@angular/core';
  import { CommonModule } from '@angular/common';
  import { FormsModule } from '@angular/forms';
  import { DescritivaService } from '../../../core/services/descritiva.service';
  import { 
    ResultadoDescritiva,
    TipoDadoEstatistico,
    TipoAnalise
  } from '../../../core/interfaces/descritiva.interface';
  import { MedidasResumoComponent } from './medidas-resumo/medidas-resumo.component';
  import { TabelaFrequenciaComponent } from './tabela-frequencia/tabela-frequencia.component';
  import { HistogramaComponent } from '../../../shared/components/histograma/histograma.component';
  
  @Component({
    selector: 'app-descritiva',
    standalone: true,
    imports: [
      CommonModule, 
      FormsModule,
      MedidasResumoComponent,
      TabelaFrequenciaComponent
    ],
    templateUrl: './descritiva.component.html'
  })
  export class DescritivaComponent implements OnInit {
    private descritivaService = inject(DescritivaService);
    
    // Input de dados
    dadosInput = signal('');
    
    // Opções de análise
    tipoDado = signal<TipoDadoEstatistico>('amostral');
    tipoAnalise = signal<TipoAnalise>('naoAgrupada');
    
    // Configuração para análise agrupada
    metodoClasses = signal<'auto' | 'manual'>('auto');
    numeroClasses = signal<number>(5);
    amplitudeClasse = signal<number>(1);
    
    // Estado
    resultado = signal<ResultadoDescritiva | null>(null);
    isLoading = signal(false);
    error = signal<string | null>(null);
    
    // Dados processados
    dadosProcessados = computed(() => {
      return this.dadosInput()
        .split(',')
        .map(v => parseFloat(v.trim()))
        .filter(v => !isNaN(v));
    });
    
    // Classes agrupadas (para preview)
    classesPreview = computed(() => {
      if (this.tipoAnalise() !== 'agrupada' || this.dadosProcessados().length === 0) {
        return [];
      }
      
      const dados = this.dadosProcessados();
      const n = dados.length;
      const min = Math.min(...dados);
      
      let k: number, h: number;
      
      if (this.metodoClasses() === 'auto') {
        k = Math.ceil(Math.sqrt(n));
        const max = Math.max(...dados);
        const amplitudeTotal = max - min;
        h = Math.ceil(amplitudeTotal / k);
      } else {
        k = this.numeroClasses();
        h = this.amplitudeClasse();
      }
      
      const max = Math.max(...dados);
      const classes = [];
      let limiteInferior = min;
      
      for (let i = 0; i < k; i++) {
        const isLastClass = i === k - 1;
        // Última classe: garantir que o limite superior inclua o valor máximo dos dados
        const limiteSuperior = isLastClass
          ? Math.max(limiteInferior + h - 1, max)
          : limiteInferior + h - 1;
        const fi = dados.filter(v => v >= limiteInferior && v <= limiteSuperior).length;
        
        classes.push({
          classe: `${limiteInferior} - ${limiteSuperior}`,
          fi
        });
        
        limiteInferior = limiteSuperior + 1;
      }
      
      return classes;
    });
    
    ngOnInit() {
      // Exemplo inicial
      this.dadosInput.set('12, 15, 18, 22, 25, 27, 30, 33, 35, 38, 40, 42, 45, 48, 50, 52, 55, 58, 60, 62');
    }
    
    podeCalcular(): boolean {
      return this.dadosProcessados().length > 0;
    }
    
    calcular() {
      try {
        this.isLoading.set(true);
        this.error.set(null);
        
        const resultado = this.descritivaService.calcularEstatisticas({
          valores: this.dadosProcessados(),
          tipoDado: this.tipoDado(),
          tipoAnalise: this.tipoAnalise(),
          numeroClasses: this.tipoAnalise() === 'agrupada' ? this.numeroClasses() : undefined,
          amplitudeClasse: this.tipoAnalise() === 'agrupada' ? this.amplitudeClasse() : undefined,
          metodoClasses: this.tipoAnalise() === 'agrupada' ? this.metodoClasses() : undefined
        });
        
        this.resultado.set(resultado);
        
      } catch (err: any) {
        this.error.set(err.message || 'Erro ao calcular estatísticas');
      } finally {
        this.isLoading.set(false);
      }
    }
    
    // Utilitários de formatação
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

    formatarListaNumeros(valores: number[] | undefined): string {
      if (!valores || valores.length === 0) return '-';
      return valores.map(v => this.formatarNumero(v)).join(', ');
    }
  }
