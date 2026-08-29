import {
  collection,
  addDoc,
  updateDoc,
  deleteDoc,
  doc,
  query,
  where,
  onSnapshot,
  orderBy,
  Timestamp,
  Unsubscribe,
} from 'firebase/firestore';
import { db } from './firebaseConfig';
import { Category, Expense, ExpenseInput } from '../types';

const EXPENSES_COLLECTION = 'expenses';

export const CATEGORIES: Category[] = [
  { id: 'food', label: 'Food', icon: '🍔', color: '#F97316' },
  { id: 'transport', label: 'Transport', icon: '🚌', color: '#3B82F6' },
  { id: 'shopping', label: 'Shopping', icon: '🛍️', color: '#EC4899' },
  { id: 'bills', label: 'Bills', icon: '🧾', color: '#EF4444' },
  { id: 'entertainment', label: 'Entertainment', icon: '🎬', color: '#8B5CF6' },
  { id: 'health', label: 'Health', icon: '💊', color: '#10B981' },
  { id: 'other', label: 'Other', icon: '📦', color: '#94A3B8' },
];

// Add a new expense document for the given user
export async function addExpense(userId: string, input: ExpenseInput) {
  return addDoc(collection(db, EXPENSES_COLLECTION), {
    userId,
    amount: Number(input.amount),
    category: input.category,
    note: input.note || '',
    date: Timestamp.fromDate(input.date),
    createdAt: Timestamp.now(),
  });
}

// Update an existing expense
export async function updateExpense(expenseId: string, input: ExpenseInput) {
  const ref = doc(db, EXPENSES_COLLECTION, expenseId);
  return updateDoc(ref, {
    amount: Number(input.amount),
    category: input.category,
    note: input.note || '',
    date: Timestamp.fromDate(input.date),
  });
}

// Delete an expense
export async function deleteExpense(expenseId: string) {
  const ref = doc(db, EXPENSES_COLLECTION, expenseId);
  return deleteDoc(ref);
}

// Subscribe to real-time updates of a user's expenses, newest first.
// Returns an unsubscribe function — call it in a useEffect cleanup.
export function subscribeToExpenses(
  userId: string,
  callback: (expenses: Expense[]) => void
): Unsubscribe {
  const q = query(
    collection(db, EXPENSES_COLLECTION),
    where('userId', '==', userId),
    orderBy('date', 'desc')
  );

  return onSnapshot(
    q,
    (snapshot) => {
      const expenses: Expense[] = snapshot.docs.map((d) => {
        const data = d.data();
        return {
          id: d.id,
          userId: data.userId,
          amount: data.amount,
          category: data.category,
          note: data.note,
          date: data.date?.toDate?.() || new Date(),
          createdAt: data.createdAt?.toDate?.(),
        };
      });
      callback(expenses);
    },
    (error) => {
      console.error('subscribeToExpenses error:', error);
    }
  );
}
