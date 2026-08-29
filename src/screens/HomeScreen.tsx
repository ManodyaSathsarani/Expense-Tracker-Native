import React, { useEffect, useMemo, useState } from 'react';
import { View, Text, FlatList, TouchableOpacity, Alert } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useAuth } from '../context/AuthContext';
import { subscribeToExpenses, deleteExpense } from '../services/expenseService';
import ExpenseItem from '../components/ExpenseItem';
import { Expense, RootStackParamList } from '../types';

type Navigation = NativeStackNavigationProp<RootStackParamList>;

export default function HomeScreen() {
  const navigation = useNavigation<Navigation>();
  const { user, logout } = useAuth();
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    const unsubscribe = subscribeToExpenses(user.uid, (data) => {
      setExpenses(data);
      setLoading(false);
    });
    return unsubscribe;
  }, [user]);

  const monthTotal = useMemo(() => {
    const now = new Date();
    return expenses
      .filter(
        (e) =>
          e.date.getMonth() === now.getMonth() &&
          e.date.getFullYear() === now.getFullYear()
      )
      .reduce((sum, e) => sum + Number(e.amount), 0);
  }, [expenses]);

  const handleDelete = (expense: Expense) => {
    Alert.alert('Delete expense', `Remove "${expense.note || expense.category}"?`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: () =>
          deleteExpense(expense.id).catch((e: Error) => Alert.alert('Error', e.message)),
      },
    ]);
  };

  return (
    <View className="flex-1 bg-background">
      {/* Header */}
      <View className="px-6 pt-4 pb-6 bg-primary rounded-b-3xl">
        <View className="flex-row justify-between items-center mb-4">
          <Text className="text-white/80 text-sm">{user?.email}</Text>
          <TouchableOpacity onPress={logout}>
            <Text className="text-white/80 text-sm">Log out</Text>
          </TouchableOpacity>
        </View>
        <Text className="text-white/80 text-sm">This month</Text>
        <Text className="text-white text-4xl font-bold">Rs {monthTotal.toFixed(2)}</Text>
      </View>

      {/* List */}
      <FlatList
        data={expenses}
        keyExtractor={(item) => item.id}
        contentContainerStyle={{ padding: 20, paddingBottom: 100 }}
        renderItem={({ item }) => (
          <ExpenseItem
            expense={item}
            onPress={(exp) => navigation.navigate('AddExpense', { expense: exp })}
            onDelete={handleDelete}
          />
        )}
        ListEmptyComponent={
          !loading ? (
            <View className="items-center mt-20">
              <Text className="text-muted text-base">No expenses yet</Text>
              <Text className="text-muted text-sm mt-1">Tap + to add your first one</Text>
            </View>
          ) : null
        }
      />

      {/* FAB */}
      <TouchableOpacity
        onPress={() => navigation.navigate('AddExpense')}
        className="absolute bottom-8 right-6 w-16 h-16 rounded-full bg-primary items-center justify-center shadow-lg"
      >
        <Text className="text-white text-3xl leading-8">+</Text>
      </TouchableOpacity>
    </View>
  );
}
