import { Component } from '@angular/core';
import { RouterOutlet, RouterLink, RouterLinkActive } from '@angular/router';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, RouterLink, RouterLinkActive, CommonModule],
  template: `
    <nav class="luxury-navbar no-print">
      <div class="nav-container">
        <div class="logo-area" routerLink="/dashboard">
          <span class="logo-icon">✨</span>
          <span class="logo-text">Event<span class="gold">Master</span></span>
        </div>
        
        <div class="nav-links">
          <a routerLink="/dashboard" routerLinkActive="active-link">📊 האירועים שלי</a>
          <a routerLink="/add-event" routerLinkActive="active-link">➕ אירוע חדש</a>
          <a routerLink="/status" routerLinkActive="active-link">📈 סטטוס</a>
          <a routerLink="/about" routerLinkActive="active-link">ℹ️ אודות</a>
        </div>
      </div>
    </nav>

    <main class="main-content">
      <router-outlet></router-outlet>
    </main>
  `,
  styleUrls: ['./app.css'] // נשים את העיצוב בקובץ ה-CSS שלו
})
export class AppComponent {}