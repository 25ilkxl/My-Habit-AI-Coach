import { useState, useEffect } from 'react';
import { Habit, CreateHabit } from '@/shared/types';

export function useHabits() {
  const [habits, setHabits] = useState<Habit[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchHabits = async () => {
    try {
      setLoading(true);
      const response = await fetch('/api/habits');
      if (!response.ok) throw new Error('Failed to fetch habits');
      const data = await response.json();
      setHabits(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unknown error');
    } finally {
      setLoading(false);
    }
  };

  const createHabit = async (habitData: CreateHabit) => {
    try {
      const response = await fetch('/api/habits', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(habitData),
      });
      if (!response.ok) throw new Error('Failed to create habit');
      const newHabit = await response.json();
      setHabits(prev => [newHabit, ...prev]);
      return newHabit;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unknown error');
      throw err;
    }
  };

  useEffect(() => {
    fetchHabits();
  }, []);

  return {
    habits,
    loading,
    error,
    createHabit,
    refetch: fetchHabits,
  };
}

export function useTodayHabits() {
  const [todayHabits, setTodayHabits] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchTodayHabits = async () => {
    try {
      setLoading(true);
      const response = await fetch('/api/habits/today');
      if (!response.ok) throw new Error('Failed to fetch today\'s habits');
      const data = await response.json();
      setTodayHabits(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unknown error');
    } finally {
      setLoading(false);
    }
  };

  const updateCheckIn = async (habitId: number, completed: boolean, notes?: string) => {
    try {
      const today = new Date().toISOString().split('T')[0];
      const response = await fetch('/api/check-ins', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          habit_id: habitId,
          check_in_date: today,
          completed,
          notes: notes || '',
        }),
      });
      if (!response.ok) throw new Error('Failed to update check-in');
      
      // Update local state
      setTodayHabits(prev => 
        prev.map(habit => 
          habit.id === habitId 
            ? { ...habit, completed, notes: notes || '' }
            : habit
        )
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unknown error');
      throw err;
    }
  };

  useEffect(() => {
    fetchTodayHabits();
  }, []);

  return {
    todayHabits,
    loading,
    error,
    updateCheckIn,
    refetch: fetchTodayHabits,
  };
}
