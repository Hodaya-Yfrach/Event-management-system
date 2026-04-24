import { Injectable, signal, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { MyEvent, Purchase } from './event.model';
import { tap } from 'rxjs/operators';
import { Observable } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class EventService {
  private http = inject(HttpClient);
  private apiUrl = 'http://localhost:3000/api/events';
  
  events = signal<MyEvent[]>([]);

  // שליפת כל האירועים
  getEvents() {
    return this.http.get<MyEvent[]>(this.apiUrl).pipe(
      tap(data => this.events.set(data))
    );
  }

  // הוספת אירוע חדש (החזרתי את זה!)
  addEvent(eventData: Partial<MyEvent>): Observable<MyEvent> {
    return this.http.post<MyEvent>(this.apiUrl, eventData).pipe(
      tap(() => this.getEvents().subscribe())
    );
  }

  // הוספת רכישה (הנתיב המיוחד שמחשב יתרה)
  addPurchase(eventId: string, purchase: Purchase): Observable<MyEvent> {
    return this.http.post<MyEvent>(`${this.apiUrl}/${eventId}/purchase`, purchase);
  }

  // עדכון אירוע
 updateEvent(id: string, data: any): Observable<MyEvent> {
  return this.http.put<MyEvent>(`${this.apiUrl}/${id}`, data).pipe(
    tap(() => this.getEvents().subscribe()) // מרענן את כל האירועים במערכת
  );
}
  // מחיקת אירוע
  deleteEvent(id: string): Observable<any> {
    return this.http.delete(`${this.apiUrl}/${id}`);
  }
}