import { Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { EventService } from '../event';
import { MyEvent, Purchase } from '../event.model';

@Component({
  selector: 'app-event-dashboard',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './event-dashboard.html',
  styleUrls: ['./event-dashboard.css']
})
export class EventDashboardComponent implements OnInit {
  public eventService = inject(EventService);
  events = this.eventService.events;

  selectedEvent = signal<MyEvent | null>(null);
  showPurchaseModal = signal(false);
  showEditModal = signal(false);
  showHistoryModal = signal(false);

  newCategory = '';
  newAmount: number | null = null;
  newDescription = '';
  editTitle = '';
  editTotalBudget = 0;
  today = new Date();

  ngOnInit() {
    this.eventService.getEvents().subscribe();
  }

  closeModals() {
    this.showPurchaseModal.set(false);
    this.showEditModal.set(false);
    this.showHistoryModal.set(false);
    this.selectedEvent.set(null);
    this.newAmount = null;
    this.newCategory = '';
    this.newDescription = '';
  }

  openHistory(ev: MyEvent) {
    this.selectedEvent.set(ev);
    this.showHistoryModal.set(true);
  }

  openPurchase(event: Event, ev: MyEvent) {
    event.stopPropagation();
    this.selectedEvent.set(ev);
    this.showPurchaseModal.set(true);
  }

  startEdit(event: Event, ev: MyEvent) {
    event.stopPropagation();
    const password = prompt('הכנס סיסמת מנהל (0000):');
    if (password === '0000') {
      this.selectedEvent.set(JSON.parse(JSON.stringify(ev)));
      this.editTitle = ev.title;
      this.editTotalBudget = ev.totalBudget;
      this.showEditModal.set(true);
    } else { alert('סיסמה שגויה!'); }
  }

  // --- בדיקת תקינות בהוספת קטגוריה בעריכה ---
  addCategoryInEdit(nameInp: HTMLInputElement, budInp: HTMLInputElement) {
    const ev = this.selectedEvent();
    if (!ev) return;

    const name = nameInp.value.trim();
    const amount = Number(budInp.value);

    if (!name || amount <= 0) {
      alert('נא להזין שם קטגוריה וסכום תקין');
      return;
    }

    // חישוב כמה תקציב כבר "תפוס" על ידי קטגוריות קיימות
    const currentAllocated = Object.values(ev.categoryBudgets).reduce((sum: any, val: any) => sum + val, 0);
    const availableBudget = this.editTotalBudget - currentAllocated;

    // בדיקה האם הקטגוריה החדשה חורגת מהתקציב שנותר להקצאה
    if (amount > availableBudget) {
      alert(`שגיאה! לא ניתן להקצות ₪${amount} לקטגוריה זו. 
נשארו רק ₪${availableBudget} פנויים בתקציב האירוע הכולל.`);
      return;
    }

    ev.categoryBudgets[name] = amount;
    nameInp.value = ''; 
    budInp.value = '';
  }

  removeCategoryFromEdit(catName: string) {
    const ev = this.selectedEvent();
    if (ev && ev.categoryBudgets) {
      delete ev.categoryBudgets[catName];
    }
  }

  saveEdit() {
    const ev = this.selectedEvent();
    if (ev?._id) {
      const totalSpent = (ev.purchases || []).reduce((sum, p) => sum + p.amount, 0);
      const newRemaining = this.editTotalBudget - totalSpent;

      this.eventService.updateEvent(ev._id, {
        title: this.editTitle,
        totalBudget: this.editTotalBudget,
        remainingBudget: newRemaining,
        categoryBudgets: ev.categoryBudgets
      }).subscribe(() => {
        this.eventService.getEvents().subscribe();
        this.closeModals();
      });
    }
  }

  confirmPurchase() {
    const ev = this.selectedEvent();
    if (ev?._id && this.newCategory && this.newAmount) {
      const amount = Number(this.newAmount);

      if (amount > ev.remainingBudget) {
        alert(`חריגה כללית! היתרה שנותרה היא ₪${ev.remainingBudget}.`);
        return;
      }

      const budgets = ev.categoryBudgets as any;
      const categoryLimit = budgets[this.newCategory] || 0;
      const spent = (ev.purchases || []).filter(p => p.category === this.newCategory).reduce((s, p) => s + p.amount, 0);

      if (categoryLimit > 0 && (spent + amount > categoryLimit)) {
        alert(`חריגה בקטגוריית ${this.newCategory}! תקציב: ₪${categoryLimit}.`);
        return;
      }

      this.eventService.addPurchase(ev._id, {
        category: this.newCategory,
        amount: amount,
        description: this.newDescription,
        date: new Date().toISOString()
      } as Purchase).subscribe(() => {
        this.eventService.getEvents().subscribe();
        this.closeModals();
      });
    }
  }

  confirmDelete(ev: MyEvent) {
    if (confirm(`למחוק את ${ev.title}?`)) {
      this.eventService.deleteEvent(ev._id!).subscribe(() => this.eventService.getEvents().subscribe());
    }
  }

  objectKeys(obj: any) { return obj ? Object.keys(obj) : []; }
  getPercent(e: MyEvent) { 
    if (!e.totalBudget) return 0;
    return Math.min(Math.round(((e.totalBudget - e.remainingBudget) / e.totalBudget) * 100), 100); 
  }
  printPurchases() { window.print(); }
}