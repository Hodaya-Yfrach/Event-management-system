import { Component, inject, signal } from '@angular/core';
import { FormBuilder, Validators, ReactiveFormsModule, FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { EventService } from '../event';
import { Router } from '@angular/router';
import { MyEvent } from '../event.model';

@Component({
  selector: 'app-add-event',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, FormsModule],
  templateUrl: './add-event.html',
  styleUrls: ['./add-event.css']
})
export class AddEventComponent {
  private fb = inject(FormBuilder);
  private eventService = inject(EventService);
  public router = inject(Router);

  // רשימת קטגוריות זמנית
  tempCategories = signal<{ name: string, budget: number }[]>([]);

  // הגדרת הטופס
  eventForm = this.fb.group({
    title: ['', [Validators.required]], 
    totalBudget: [0, [Validators.required, Validators.min(1)]],
    date: [''] 
  });

  // פונקציה לחישוב סכום הקטגוריות הנוכחי
  getTotalCategoriesSum(): number {
    return this.tempCategories().reduce((sum, cat) => sum + cat.budget, 0);
  }

  addCategory(nameInp: HTMLInputElement, budInp: HTMLInputElement) {
    const name = nameInp.value.trim();
    const budget = Number(budInp.value);
    const maxBudget = this.eventForm.value.totalBudget || 0;

    if (name && budget > 0) {
      // תוספת: בדיקת חריגה מהתקציב הכללי
      if (this.getTotalCategoriesSum() + budget > maxBudget) {
        alert(`חריגה! סכום הקטגוריות (₪${this.getTotalCategoriesSum() + budget}) עולה על התקציב הכולל (₪${maxBudget})`);
        return;
      }

      this.tempCategories.update(list => [...list, { name, budget }]);
      nameInp.value = ''; 
      budInp.value = '';
    }
  }

  removeCategory(index: number) {
    this.tempCategories.update(list => list.filter((_, i) => i !== index));
  }

  onSubmit() {
    if (this.eventForm.valid) {
      const formVal = this.eventForm.value;
      const totalBudget = formVal.totalBudget || 0;
      
      const categoryBudgetsObj: { [key: string]: number } = {};
      const categoryTargetsObj: { [key: string]: number } = {};

      this.tempCategories().forEach(cat => {
        categoryBudgetsObj[cat.name] = 0; // הניצול מתחיל ב-0
        categoryTargetsObj[cat.name] = cat.budget; // שמירת היעד לסטטוס
      });

      const newEvent: Partial<MyEvent> = {
        title: formVal.title || '',
        totalBudget: totalBudget,
        remainingBudget: totalBudget,
        date: formVal.date || new Date().toISOString().split('T')[0],
        categoryBudgets: categoryBudgetsObj,
        categoryTargets: categoryTargetsObj, // הוספת השדה לשרת
        purchases: []
      };

      this.eventService.addEvent(newEvent).subscribe({
        next: () => this.router.navigate(['/dashboard']),
        error: (err) => console.error('Save error:', err)
      });
    }
  }
}