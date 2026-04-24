import { bootstrapApplication } from '@angular/platform-browser';
import { AppComponent } from './app/app'; // וודא שהנתיב והשם תואמים
import { appConfig } from './app/app.config';

bootstrapApplication(AppComponent, appConfig)
  .catch((err) => console.error(err));