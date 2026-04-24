import { Component, inject, computed, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { EventService } from '../event';

@Component({
  selector: 'app-status',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './status.html',
  styleUrls: ['./status.css']
})
export class StatusComponent implements OnInit {
  private eventService = inject(EventService);
  events = this.eventService.events; 

  selectedEventId = signal<string | null>(null);

  ngOnInit() {
    this.eventService.getEvents().subscribe();
  }

  selectEvent(id: string | null) {
    this.selectedEventId.set(id);
  }

  currentEvent = computed<any>(() => 
    this.events().find((e: any) => e._id === this.selectedEventId())
  );

  displayTitle = computed(() => 
    this.currentEvent() ? `סטטוס: ${this.currentEvent()?.title}` : 'סיכום תקציבי משולב'
  );

  totalBudget = computed(() => {
    const ev = this.currentEvent();
    return ev ? Number(ev.totalBudget) : this.events().reduce((sum, e) => sum + (Number(e.totalBudget) || 0), 0);
  });

  totalRemaining = computed(() => {
    const ev = this.currentEvent();
    return ev ? Number(ev.remainingBudget) : this.events().reduce((sum, e) => sum + (Number(e.remainingBudget) || 0), 0);
  });

  totalSpent = computed(() => this.totalBudget() - this.totalRemaining());

  // פונקציה שמחברת בין הניצול ליעד
  getCatData(key: any) {
    const ev = this.currentEvent();
    if (!ev) return { spent: 0, target: 0, percent: 0, color: '#333' };

    const s = Number(ev.categoryBudgets instanceof Map ? ev.categoryBudgets.get(key) : ev.categoryBudgets?.[key]) || 0;
    const t = Number(ev.categoryTargets instanceof Map ? ev.categoryTargets.get(key) : ev.categoryTargets?.[key]) || 0;
    
    const p = t > 0 ? Math.min(Math.round((s / t) * 100), 100) : (s > 0 ? 100 : 0);
    let color = p >= 90 ? '#ff4d4d' : p >= 70 ? '#f1c40f' : '#2ecc71';

    return { spent: s, target: t, percent: p, color };
  }

  spentPercent = computed(() => {
    const budget = this.totalBudget();
    return budget <= 0 ? 0 : Math.min(Math.round((this.totalSpent() / budget) * 100), 100);
  });
  
  getRGB = computed(() => {
    const p = this.spentPercent();
    if (p >= 90) return '255, 77, 77';
    if (p >= 70) return '241, 196, 15';
    return '46, 204, 113';
  });
}