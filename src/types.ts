export type CategoryId =
  | 'food'
  | 'transport'
  | 'shopping'
  | 'bills'
  | 'entertainment'
  | 'health'
  | 'other';

export interface Category {
  id: CategoryId;
  label: string;
  icon: string;
  color: string;
}

export interface Expense {
  id: string;
  userId: string;
  amount: number;
  category: CategoryId;
  note: string;
  date: Date;
  createdAt?: Date;
}

export interface ExpenseInput {
  amount: number | string;
  category: CategoryId;
  note?: string;
  date: Date;
}

// Navigation param lists
export type AuthStackParamList = {
  Login: undefined;
  Signup: undefined;
};

export type MainTabParamList = {
  Home: undefined;
  Summary: undefined;
};

export type RootStackParamList = {
  MainTabs: undefined;
  AddExpense: { expense?: Expense } | undefined;
};
