import { 
    Component, 
    signal, 
    computed, 
    inject, 
    OnInit,
    AfterViewInit,
    ViewChild,
    ElementRef,
    effect 
  } from '@angular/core';
  import { CommonModule } from '@angular/common';
  import { FormsModule } from '@angular/forms';
  import { CorrelacaoService } from '../../../core/services/correlacao.service';
  import { CorrelacaoResultado } from '../../../core/interfaces/correlacao.interface';
  import { Chart, registerables } from 'chart.js';
  
  Chart.register(...registerables);
  
  @Component({
    selector: 'app-correlacao',
    standalone: true,
    imports: [CommonModule, FormsModule],
    templateUrl: './correlacao.component.html'
  })
  export class CorrelacaoComponent implements OnInit, AfterViewInit {
    private correlacaoService = inject(CorrelacaoService);
    
    @ViewChild('correlacaoChart') chartCanvas!: ElementRef<HTMLCanvasElement>;
    private chart: Chart | null = null;
    
    // Inputs
    inputX = signal('');
    inputY = signal('');
    tipoCorrelacao = signal<'pearson' | 'spearman' | 'kendall' | 'todos'>('todos');
    
    // Dados processados
    x = computed(() => {
      return this.inputX()
        .split(',')
        .map(v => parseFloat(v.trim()))
        .filter(v => !isNaN(v));
    });
    
    y = computed(() => {
      return this.inputY()
        .split(',')
        .map(v => parseFloat(v.trim()))
        .filter(v => !isNaN(v));
    });
    
    // Estado
    resultado = signal<CorrelacaoResultado | null>(null);
    isLoading = signal(false);
    error = signal<string | null>(null);
    
    // Utilitários para o template
    Math = Math;
    
    constructor() {
      effect(() => {
        if (this.resultado()) {
          setTimeout(() => this.atualizarGrafico(), 100);
        }
      });
    }
    
    ngOnInit() {
      // Exemplo inicial
      this.inputX.set('1, 2, 3, 4, 5, 6, 7, 8, 9, 10');
      this.inputY.set('2, 4, 6, 8, 10, 12, 14, 16, 18, 20');
    }
    
    ngAfterViewInit() {
      if (this.resultado()) {
        this.atualizarGrafico();
      }
    }
    
    processarInputs() {
      // Apenas validação, sem ação adicional
    }
    
    podeCalcular(): boolean {
      const xVals = this.x();
      const yVals = this.y();
      return xVals.length === yVals.length && xVals.length >= 2;
    }
    
    async calcular() {
      try {
        this.isLoading.set(true);
        this.error.set(null);
        
        const xVals = this.x();
        const yVals = this.y();
        
        if (xVals.length !== yVals.length) {
          throw new Error('X e Y devem ter o mesmo número de valores');
        }
        
        if (xVals.length < 2) {
          throw new Error('São necessários pelo menos 2 pares para correlação');
        }
        
        const resultado = this.correlacaoService.calcularCorrelacao({
          x: xVals,
          y: yVals,
          tipo: this.tipoCorrelacao()
        });
        
        this.resultado.set(resultado);
        this.atualizarGrafico();
        
      } catch (err: any) {
        this.error.set(err.message || 'Erro ao calcular correlação');
      } finally {
        this.isLoading.set(false);
      }
    }
    
    private atualizarGrafico() {
      if (!this.chartCanvas || !this.resultado()) return;
      
      const resultado = this.resultado()!;
      
      if (this.chart) {
        this.chart.destroy();
      }
      
      // Pontos de dispersão
      const pontos = resultado.x.map((x, i) => ({ x, y: resultado.y[i] }));
      
      // Linha de tendência (se houver correlação linear)
      let linhaTendencia: { x: number; y: number }[] = [];
      if (Math.abs(resultado.pearson) > 0.3) {
        const minX = Math.min(...resultado.x);
        const maxX = Math.max(...resultado.x);
        
        // Coeficientes da regressão linear simples (para linha de tendência)
        const mediaX = resultado.mediaX;
        const mediaY = resultado.mediaY;
        const desvioX = resultado.desvioX;
        const desvioY = resultado.desvioY;
        const r = resultado.pearson;
        
        const inclinacao = r * (desvioY / desvioX);
        const intercepto = mediaY - inclinacao * mediaX;
        
        linhaTendencia = [
          { x: minX, y: intercepto + inclinacao * minX },
          { x: maxX, y: intercepto + inclinacao * maxX }
        ];
      }
      
      this.chart = new Chart(this.chartCanvas.nativeElement, {
        type: 'scatter',
        data: {
          datasets: [
            {
              label: 'Dados',
              data: pontos,
              backgroundColor: 'rgba(59, 130, 246, 0.8)',
              pointRadius: 5,
              pointHoverRadius: 7
            },
            ...(linhaTendencia.length > 0 ? [{
              label: 'Linha de Tendência',
              data: linhaTendencia,
              type: 'line' as const,
              borderColor: 'rgba(239, 68, 68, 0.8)',
              borderWidth: 2,
              pointRadius: 0,
              fill: false,
              tension: 0
            }] : [])
          ]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: {
            legend: {
              labels: { color: '#fff' }
            },
            tooltip: {
              callbacks: {
                label: (context) => {
                  if (context.dataset.label === 'Dados') {
                    return `(${context.parsed?.x?.toFixed(2)}, ${context.parsed?.y?.toFixed(2)})`;
                  }
                  return `y = ${context.parsed?.y?.toFixed(2)}`;
                }
              }
            }
          },
          scales: {
            x: {
              title: { display: true, text: 'X', color: '#fff' },
              ticks: { color: '#fff' },
              grid: { color: 'rgba(255,255,255,0.1)' }
            },
            y: {
              title: { display: true, text: 'Y', color: '#fff' },
              ticks: { color: '#fff' },
              grid: { color: 'rgba(255,255,255,0.1)' }
            }
          }
        }
      });
    }
    
    formatarNumero(valor: number | undefined): string {
      if (valor === undefined || valor === null) return '-';
      return valor.toFixed(4).replace('.', ',');
    }
    
    formatarPValor(valor: number | undefined): string {
      if (valor === undefined || valor === null) return '-';
      if (valor < 0.001) return '< 0,001';
      if (valor < 0.01) return '< 0,01';
      if (valor < 0.05) return '< 0,05';
      return valor.toFixed(4).replace('.', ',');
    }
  }