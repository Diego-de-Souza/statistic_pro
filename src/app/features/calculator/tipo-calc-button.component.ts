import { CommonModule } from '@angular/common';
import { Component, EventEmitter, HostListener, Input, Output } from '@angular/core';

@Component({
  selector: 'app-tipo-calc-button',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './tipo-calc-button.component.html',
  host: { role: 'button', tabindex: '0' },
})
export class TipoCalcButtonComponent {
  @Input() label = '';
  @Input() selected = false;
  @Input() tipo!: { value: string; label: string };
  @Output() select = new EventEmitter<{ value: string; label: string }>();

  @HostListener('click')
  emitSelect() {
    this.select.emit(this.tipo);
  }
}
