import React, { useEffect, useMemo, useState } from 'react';
import { View, Text, ScrollView, Dimensions } from 'react-native';
import { PieChart } from 'react-native-chart-kit';
import { useAuth } from '../context/AuthContext';
import { subscribeToExpenses, CATEGORIES } from '../services/expenseService';
import { Expense } from '../types';

const screenWidth = Dimensions.get('window').width;

interface CategorySlice {
  name: string;
  amount: number;
  color: string;
  legendFontColor: string;
  legendFontSize: number;
}

export default function SummaryScreen() {
  const { user } = useAuth();
  const [expenses, setExpenses] = useState<Expense[]>([]);

  useEffect(() => {
    if (!user) return;
    const unsubscribe = subscribeToExpenses(user.uid, setExpenses);
    return unsubscribe;
  }, [user]);

  const now = new Date();
  const monthExpenses = useMemo(
    () =>
      expenses.filter(
        (e) => e.date.getMonth() === now.getMonth() && e.date.getFullYear() === now.getFullYear()
      ),
    [expenses]
  );

  const byCategory: CategorySlice[] = useMemo(() => {
    const totals: Partial<Record<string, number>> = {};
    monthExpenses.forEach((e) => {
      totals[e.category] = (totals[e.category] ?? 0) + Number(e.amount);
    });
    return CATEGORIES.map((c) => ({
      name: c.label,
      amount: totals[c.id] ?? 0,
      color: c.color,
      legendFontColor: '#475569',
      legendFontSize: 13,
    })).filter((c) => c.amount > 0);
  }, [monthExpenses]);

  const total = monthExpenses.reduce((sum, e) => sum + Number(e.amount), 0);
  const monthLabel = now.toLocaleDateString(undefined, { month: 'long', year: 'numeric' });

  return (
    <ScrollView className="flex-1 bg-background" contentContainerStyle={{ padding: 20 }}>
      <Text className="text-2xl font-bold text-slate-800 mb-1">Monthly Summary</Text>
      <Text className="text-muted mb-6">{monthLabel}</Text>

      <View className="bg-card rounded-2xl p-5 mb-6 shadow-sm">
        <Text className="text-muted text-sm">Total spent</Text>
        <Text className="text-3xl font-bold text-slate-800">Rs {total.toFixed(2)}</Text>
      </View>

      {byCategory.length === 0 ? (
        <View className="items-center mt-10">
          <Text className="text-muted">No expenses recorded this month yet</Text>
        </View>
      ) : (
        <View className="bg-card rounded-2xl p-4 shadow-sm">
          <PieChart
            data={byCategory}
            width={screenWidth - 72}
            height={220}
            accessor="amount"
            backgroundColor="transparent"
            paddingLeft="8"
            chartConfig={{
              color: () => `#334155`,
              labelColor: () => '#334155',
            }}
          />
        </View>
      )}

      {/* Category breakdown list */}
      <View className="mt-6">
        {[...byCategory]
          .sort((a, b) => b.amount - a.amount)
          .map((c) => (
            <View
              key={c.name}
              className="flex-row justify-between items-center bg-card rounded-xl px-4 py-3 mb-2"
            >
              <View className="flex-row items-center">
                <View
                  className="w-3 h-3 rounded-full mr-3"
                  style={{ backgroundColor: c.color }}
                />
                <Text className="text-slate-700">{c.name}</Text>
              </View>
              <Text className="font-semibold text-slate-800">Rs {c.amount.toFixed(2)}</Text>
            </View>
          ))}
      </View>
    </ScrollView>
  );
}
