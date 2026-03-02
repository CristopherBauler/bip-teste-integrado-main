import { Component } from '@angular/core';
import { RouterOutlet, RouterLink, RouterLinkActive } from '@angular/router';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
  template: `
    <div class="layout">
      <header class="header">
        <a routerLink="/" class="logo">Benefícios</a>
        <nav>
          <a routerLink="/" routerLinkActive="active" [routerLinkActiveOptions]="{exact: true}">Lista</a>
          <a routerLink="/novo" routerLinkActive="active">Novo</a>
        </nav>
      </header>
      <main class="main">
        <router-outlet></router-outlet>
      </main>
    </div>
  `,
  styles: [`
    .layout { min-height: 100vh; display: flex; flex-direction: column; }
    .header { display: flex; align-items: center; justify-content: space-between; padding: 1rem 1.5rem; border-bottom: 1px solid var(--border); background: var(--surface); }
    .logo { font-weight: 700; font-size: 1.25rem; }
    nav { display: flex; gap: 1.5rem; }
    nav a.active { color: var(--accent); }
    .main { flex: 1; padding: 1.5rem; max-width: 960px; margin: 0 auto; width: 100%; }
  `]
})
export class AppComponent {}
