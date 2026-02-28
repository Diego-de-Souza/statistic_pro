import { CommonModule } from "@angular/common";
import { Component, input, OnInit, ElementRef, ViewChild, effect } from "@angular/core";
import Chart from 'chart.js/auto';

@Component({
    selector: 'app-histograma',
    templateUrl: './histograma.component.html',
    standalone: true,
    imports: [CommonModule],
    styleUrls: ['./histograma.component.css']
})
export class HistogramaComponent implements OnInit {
    public dadosHistograma = input<{ labels: string[]; frequencias: number[] }>({ labels: [], frequencias: [] });
    public totalObservacoes = input<number>(0);
    public media = input<number | null>(null);
    public mediana = input<number | null>(null);
    
    @ViewChild('chartCanvas') chartCanvas!: ElementRef<HTMLCanvasElement>;
    
    private chart: Chart | null = null;
    
    constructor() {
        effect(() => {
            const dadosHistograma = this.dadosHistograma();
            if (dadosHistograma.labels.length > 0) {
                this.atualizarHistograma();
            }
        });
    }
    
    ngOnInit() {
        setTimeout(() => this.atualizarHistograma(), 100);
    }
    
    private initChart() {
        if (!this.chartCanvas) return;
    
        const ctx = this.chartCanvas.nativeElement.getContext('2d');
        if (!ctx) return;
        
        if (this.chart) {
            this.chart.destroy();
        }
    
        this.chart = new Chart(ctx, {
            type: 'bar',
            data: {
                labels: [],
                datasets: [
                    {
                        type: 'bar',
                        label: 'Frequência Absoluta',
                        data: [],
                        backgroundColor: 'rgba(54, 162, 235, 0.7)',
                        borderColor: 'rgba(54, 162, 235, 1)',
                        borderWidth: 1,
                        barPercentage: 0.9,
                        categoryPercentage: 0.9,
                        order: 2 
                    },
                    {
                        type: 'line',
                        label: 'Polígono de Frequência',
                        data: [],
                        borderColor: 'rgba(255, 99, 132, 1)',
                        backgroundColor: 'transparent',
                        borderWidth: 3,
                        pointBackgroundColor: 'rgba(255, 99, 132, 1)',
                        pointBorderColor: '#fff',
                        pointRadius: 4,
                        pointHoverRadius: 6,
                        tension: 0, 
                        fill: false,
                        order: 1 
                    }
                ]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        labels: { color: '#fff' }
                    },
                    title: {
                        display: true,
                        text: 'Histograma com Polígono de Frequência',
                        color: '#fff',
                        font: { size: 16, weight: 'bold' }
                    },
                    tooltip: {
                        callbacks: {
                            label: (context: any) => {
                                const label = context.dataset.label || '';
                                const value = context.raw as number;
                                const total = this.totalObservacoes() || 0;
                                const percentual = total > 0 ? ((value / total) * 100).toFixed(2) : '0';
                                return `${label}: ${value} (${percentual}%)`;
                            }
                        }
                    }
                },
                scales: {
                    y: {
                        beginAtZero: true,
                        grid: { color: 'rgba(255,255,255,0.1)' },
                        ticks: { 
                            color: '#fff',
                            stepSize: 1,
                            callback: (value: any) => Number.isInteger(value) ? value : null
                        },
                        title: {
                            display: true,
                            text: 'Frequência Absoluta',
                            color: '#fff'
                        }
                    },
                    x: {
                        grid: { color: 'rgba(255,255,255,0.1)' },
                        ticks: { color: '#fff', maxRotation: 45, minRotation: 45 },
                        title: {
                            display: true,
                            text: 'Valores',
                            color: '#fff'
                        }
                    }
                }
            }
        });
    }

    private updateChart() {
        if (!this.chart) return;
    
        const tabela = this.dadosHistograma();
        
        const labels = tabela.labels.map(label => label.toString());
        const frequencias = tabela.frequencias;
        
        const pontosPoligono = this.prepararDadosPoligono(tabela);
        
        this.chart.data.labels = pontosPoligono.labels;
        this.chart.data.datasets[0].data = pontosPoligono.frequenciasBarras;
        this.chart.data.datasets[1].data = pontosPoligono.frequenciasLinha;
        
        const stats = [];
        const mediaValue = this.media();
        const medianaValue = this.mediana();
        
        if (mediaValue !== null && !isNaN(mediaValue)) {
            stats.push(`Média: ${mediaValue.toFixed(2)}`);
        }
        if (medianaValue !== null && !isNaN(medianaValue)) {
            stats.push(`Mediana: ${medianaValue.toFixed(2)}`);
        }
        
        if (stats.length > 0 && this.chart.options.plugins) {
            this.chart.options.plugins.subtitle = {
                display: true,
                text: stats.join(' • '),
                color: '#aaa',
                font: { size: 12, style: 'italic' }
            };
        }
        
        this.chart.update();
    }

    private prepararDadosPoligono(tabela: { labels: string[]; frequencias: number[] }) {
        if (tabela.labels.length === 0) {
            return {
                labels: [],
                frequenciasBarras: [],
                frequenciasLinha: []
            };
        }

        const valores = tabela.labels;
        const frequencias = tabela.frequencias;
        
        const menorValor = Math.min(...valores.map(Number));
        const maiorValor = Math.max(...valores.map(Number));
        const amplitude = maiorValor - menorValor;
        const intervalo = tabela.frequencias.length > 1 ? Number(valores[1]) - Number(valores[0]) : 1;
        
        const labelsPoligono = [
            (menorValor - intervalo).toString(), 
            ...valores.map(v => v.toString()),
            (maiorValor + intervalo).toString()  
        ];
        
        const dadosBarras = [
            0, 
            ...frequencias,
            0  
        ];
        
        const dadosLinha = [
            0, 
            ...frequencias,
            0  
        ];
        
        return {
            labels: labelsPoligono,
            frequenciasBarras: dadosBarras,
            frequenciasLinha: dadosLinha
        };
    }

    private atualizarHistograma() {
        if (!this.chartCanvas) {
            setTimeout(() => this.atualizarHistograma(), 100);
            return;
        }
        
        if (!this.chart) {
            this.initChart();
        } else {
            this.updateChart();
        }
    }
}