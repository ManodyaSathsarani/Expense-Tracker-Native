import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, ScrollView, Alert } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useAuth } from '../context/AuthContext';
import { addExpense, updateExpense, CATEGORIES } from '../services/expenseService';
import { CategoryId, RootStackParamList } from '../types';

type Props = NativeStackScreenProps<RootStackParamList, 'AddExpense'>;

export default function AddExpenseScreen({ navigation, route }: Props) {
  const { user } = useAuth();
  const editingExpense = route.params?.expense;
  const isEditing = !!editingExpense;

  const [amount, setAmount] = useState(editingExpense ? String(editingExpense.amount) : '');
  const [category, setCategory] = useState<CategoryId>(editingExpense?.category ?? CATEGORIES[0].id);
  const [note, setNote] = useState(editingExpense?.note ?? '');
  const [saving, setSaving] = useState(false);

  const handleSave = async () => {
    const numericAmount = parseFloat(amount);
    if (!amount || isNaN(numericAmount) || numericAmount <= 0) {
      Alert.alert('Invalid amount', 'Please enter a valid amount greater than 0.');
      return;
    }
    if (!user) return;
    setSaving(true);
    try {
      const payload = {
        amount: numericAmount,
        category,
        note,
        date: editingExpense?.date ?? new Date(),
      };
      if (isEditing && editingExpense) {
        await updateExpense(editingExpense.id, payload);
      } else {
        await addExpense(user.uid, payload);
      }
      navigation.goBack();
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Something went wrong';
      Alert.alert('Error', message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <ScrollView className="flex-1 bg-background" contentContainerStyle={{ padding: 24 }}>
      <Text className="text-2xl font-bold text-slate-800 mb-6">
        {isEditing ? 'Edit Expense' : 'New Expense'}
      </Text>

      <Text className="text-sm text-muted mb-1">Amount (Rs)</Text>
      <TextInput
        value={amount}
        onChangeText={setAmount}
        keyboardType="decimal-pad"
        placeholder="0.00"
        className="bg-card rounded-xl px-4 py-3 mb-5 border border-slate-200 text-lg"
      />

      <Text className="text-sm text-muted mb-2">Category</Text>
      <View className="flex-row flex-wrap mb-5" style={{ gap: 8 }}>
        {CATEGORIES.map((c) => (
          <TouchableOpacity
            key={c.id}
            onPress={() => setCategory(c.id)}
            className={`px-4 py-2 rounded-full border flex-row items-center ${
              category === c.id ? 'bg-primary border-primary' : 'bg-card border-slate-200'
            }`}
          >
            <Text className="mr-1">{c.icon}</Text>
            <Text className={category === c.id ? 'text-white font-medium' : 'text-slate-700'}>
              {c.label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <Text className="text-sm text-muted mb-1">Note (optional)</Text>
      <TextInput
        value={note}
        onChangeText={setNote}
        placeholder="e.g. Lunch with friends"
        className="bg-card rounded-xl px-4 py-3 mb-8 border border-slate-200"
      />

      <TouchableOpacity
        onPress={handleSave}
        disabled={saving}
        className="bg-primary rounded-xl py-4 items-center"
      >
        <Text className="text-white font-semibold text-base">
          {saving ? 'Saving…' : isEditing ? 'Save Changes' : 'Add Expense'}
        </Text>
      </TouchableOpacity>
    </ScrollView>
  );
}
