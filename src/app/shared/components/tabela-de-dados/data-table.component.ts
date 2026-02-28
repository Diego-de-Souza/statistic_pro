import { Component, input, Input, OnInit, signal } from "@angular/core";


@Component({
    selector: 'data-table',
    standalone: true,
    templateUrl: './data-table.component.html',
    styleUrls: ['./data-table.component.css']

})
export class DataTableComponent implements OnInit{
    public dadosTabela = input<any[]>([]);
    public totalAlunos = signal<number>(0);
    public frequenciaRelativa = signal<number>(0);


    ngOnInit(): void {
        
        this.totalAlunos.set(this.dadosTabela().reduce((acc, item) => acc + item.frequenciaAbsoluta, 0));
        this.frequenciaRelativa.set(this.dadosTabela().reduce((acc, item) => acc + item.frequenciaRelativa, 0));
    }

    getFrequenciaRelativa(valor: number): string {
        return (valor / this.totalAlunos()).toFixed(4).replace('.', ',');
    }
    
      // Getter para calcular percentual formatado
    getPercentual(valor: number): string {
        return ((valor / this.totalAlunos()) * 100).toFixed(2).replace('.', ',') + '%';
    }
}