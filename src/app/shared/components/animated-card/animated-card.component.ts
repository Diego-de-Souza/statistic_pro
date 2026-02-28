import { Component, EventEmitter, Input, Output, signal } from '@angular/core';

@Component({
  selector: 'app-animated-card',
  standalone: true,
  template: `
    <div 
      class="glass-card p-6 hover-lift hover-glow cursor-pointer transition-all duration-500"
      [class.animate-glow]="isHovered()"
      (mouseenter)="isHovered.set(true)"
      (mouseleave)="isHovered.set(false)"
      [style.transform]="isHovered() ? 'scale(1.02)' : 'scale(1)'"
    >
      <div class="flex items-start justify-between mb-4">
        <div class="w-12 h-12 rounded-xl bg-gradient-to-br from-primary-500/20 to-secondary-500/20 flex items-center justify-center">
          <ng-content select="[icon]"></ng-content>
        </div>
        @if (badge) {
          <span class="px-3 py-1 text-xs font-medium rounded-full bg-gradient-to-r from-primary-500 to-secondary-500 text-white">
            {{ badge }}
          </span>
        }
      </div>

      <h3 class="text-xl font-bold text-white mb-2">{{ title }}</h3>
      
      @if (subtitle) {
        <p class="text-gray-400 text-sm mb-4">{{ subtitle }}</p>
      }

      <div class="text-gray-300">
        <ng-content></ng-content>
      </div>

      @if (linkText) {
        <button 
          class="mt-4 text-primary-400 hover:text-primary-300 transition-colors flex items-center gap-2 group"
          (click)="onClick.emit()"
        >
          {{ linkText }}
          <svg class="w-4 h-4 group-hover:translate-x-1 transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7" />
          </svg>
        </button>
      }
    </div>
  `,
  styles: [`
    :host {
      display: block;
    }
  `]
})
export class AnimatedCardComponent {
  @Input() title!: string;
  @Input() subtitle?: string;
  @Input() badge?: string;
  @Input() linkText?: string;
  @Output() onClick = new EventEmitter<void>();

  isHovered = signal(false);
}