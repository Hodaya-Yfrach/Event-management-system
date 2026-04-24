export interface Purchase {
  category: string;
  amount: number;
  description: string;
  date: string;
}

export interface MyEvent {
  _id?: string;
  title: string;
  totalBudget: number;
  remainingBudget: number;
  date: string;
  categoryBudgets: { [key: string]: number };
  purchases: Purchase[];
  categoryTargets: { [key: string]: number };
  
}