import { Routes } from '@angular/router';
import { EventDashboardComponent } from './event-dashboard/event-dashboard';
import { AddEventComponent } from './add-event/add-event';
import { StatusComponent } from './status/status';
import { AboutComponent } from './about/about'; // דף אודות שניצור מיד

export const routes: Routes = [
  { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
  { path: 'dashboard', component: EventDashboardComponent },
  { path: 'add-event', component: AddEventComponent },
  { path: 'status', component: StatusComponent },
  { path: 'about', component: AboutComponent },
  { path: '**', redirectTo: 'dashboard' }
];