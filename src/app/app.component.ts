import { Component, signal, computed, effect } from '@angular/core';
import { RouterOutlet } from '@angular/router';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet],
  template: `
    <div class="min-h-screen bg-gradient-to-br from-dark-300 via-dark-200 to-dark-300">
      <!-- Partículas animadas de fundo -->
      <div class="fixed inset-0 overflow-hidden pointer-events-none">
        @for (particle of particles(); track particle.id) {
          <div
            class="absolute rounded-full bg-gradient-to-r from-primary-500/20 to-secondary-500/20 blur-xl"
            [style.width.px]="particle.size"
            [style.height.px]="particle.size"
            [style.left.%]="particle.x"
            [style.top.%]="particle.y"
            [style.animation]="'float ' + particle.duration + 's ease-in-out infinite'"
            [style.animationDelay]="particle.delay + 's'"
          ></div>
        }
      </div>

      <!-- Conteúdo principal -->
      <div class="relative z-10">
        <router-outlet></router-outlet>
      </div>
    </div>
  `
})
export class AppComponent {
  title = 'statistica-pro';
  
  // Partículas animadas
  particles = signal(
    Array.from({ length: 20 }, (_, i) => ({
      id: i,
      x: Math.random() * 100,
      y: Math.random() * 100,
      size: Math.random() * 300 + 100,
      duration: Math.random() * 10 + 10,
      delay: Math.random() * 5
    }))
  );

  constructor() {
    effect(() => {
      console.log('Statistica Pro iniciado com sucesso!');
    });
  }
}