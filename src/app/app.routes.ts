import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    loadComponent: () => import('./features/calculator/calculator.component')
      .then(m => m.CalculatorComponent)
  },
  {
    path: 'glossary',
    loadComponent: () => import('./features/glossary/glossary.component')
      .then(m => m.GlossaryComponent)
  },
  {
    path: '**',
    redirectTo: ''
  }
];