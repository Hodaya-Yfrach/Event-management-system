import { ApplicationConfig, provideZonelessChangeDetection } from '@angular/core';
import { provideRouter } from '@angular/router';
import { provideHttpClient, withFetch } from '@angular/common/http';
import { routes } from './app.routes';

export const appConfig: ApplicationConfig = {
  providers: [
    // השורה הזו היא הקריטית! היא אומרת לאנגולר לעבוד בלי Zone.js
    provideZonelessChangeDetection(), 
    provideRouter(routes), 
    provideHttpClient(withFetch())
  ]
};