import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { CATEGORIES } from '../services/expenseService';
import { Expense } from '../types';

interface Props {
  expense: Expense;
  onPress: (expense: Expense) => void;
  onDelete: (expense: Expense) => void;
}

export default function ExpenseItem({ expense, onPress, onDelete }: Props) {
  const cat = CATEGORIES.find((c) => c.id === expense.category) ?? CATEGORIES[CATEGORIES.length - 1];
  const dateStr = expense.date.toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
  });

  return (
    <TouchableOpacity
      onPress={() => onPress(expense)}
      onLongPress={() => onDelete(expense)}
      className="flex-row items-center bg-card rounded-2xl px-4 py-3 mb-3 shadow-sm"
    >
      <View
        className="w-11 h-11 rounded-full items-center justify-center mr-3"
        style={{ backgroundColor: cat.color + '22' }}
      >
        <Text className="text-lg">{cat.icon}</Text>
      </View>

      <View className="flex-1">
        <Text className="text-base font-semibold text-slate-800">{cat.label}</Text>
        {!!expense.note && (
          <Text className="text-sm text-muted" numberOfLines={1}>
            {expense.note}
          </Text>
        )}
      </View>

      <View className="items-end">
        <Text className="text-base font-bold text-slate-800">
          Rs {Number(expense.amount).toFixed(2)}
        </Text>
        <Text className="text-xs text-muted">{dateStr}</Text>
      </View>
    </TouchableOpacity>
  );
}
