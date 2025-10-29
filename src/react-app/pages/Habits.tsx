import { useState } from 'react';
import { Plus, CheckCircle2, Circle, Target, TrendingUp } from 'lucide-react';
import Navigation from '@/react-app/components/Navigation';
import { useTodayHabits, useHabits } from '@/react-app/hooks/useHabits';

export default function Habits() {
  const [showAddForm, setShowAddForm] = useState(false);
  const [newHabitName, setNewHabitName] = useState('');
  const [newHabitDescription, setNewHabitDescription] = useState('');
  
  const { todayHabits, loading: todayLoading, updateCheckIn } = useTodayHabits();
  const { createHabit, loading: createLoading } = useHabits();

  const handleCreateHabit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newHabitName.trim()) return;
    
    try {
      await createHabit({
        name: newHabitName.trim(),
        description: newHabitDescription.trim() || undefined,
      });
      setNewHabitName('');
      setNewHabitDescription('');
      setShowAddForm(false);
      // Refresh today's habits to include the new one
      window.location.reload();
    } catch (error) {
      console.error('Failed to create habit:', error);
    }
  };

  const handleToggleHabit = async (habitId: number, currentStatus: boolean) => {
    try {
      await updateCheckIn(habitId, !currentStatus);
    } catch (error) {
      console.error('Failed to update habit:', error);
    }
  };

  const completedToday = todayHabits.filter(h => h.completed).length;
  const totalHabits = todayHabits.length;

  const getMotivationalMessage = () => {
    if (totalHabits === 0) return "Let's start building your first habit!";
    if (completedToday === totalHabits) return "🎉 Perfect day! All habits completed!";
    if (completedToday > totalHabits / 2) return "Great progress! You're doing amazing!";
    if (completedToday > 0) return "Nice start! Keep the momentum going!";
    return "Ready to tackle today's habits?";
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-pink-50 to-blue-50 pb-20">
      {/* Header */}
      <header className="bg-white/80 backdrop-blur-sm border-b border-purple-100 px-4 py-6 shadow-sm">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Today's Habits</h1>
            <p className="text-gray-600 mt-1">{getMotivationalMessage()}</p>
          </div>
          <button
            onClick={() => setShowAddForm(true)}
            className="w-12 h-12 bg-gradient-to-br from-purple-600 to-pink-600 text-white rounded-full flex items-center justify-center shadow-lg hover:shadow-xl transition-shadow"
          >
            <Plus className="w-6 h-6" />
          </button>
        </div>

        {/* Progress */}
        {totalHabits > 0 && (
          <div className="mt-4 p-4 bg-gradient-to-r from-purple-100 to-pink-100 rounded-2xl border border-purple-200">
            <div className="flex items-center gap-3 mb-2">
              <TrendingUp className="w-5 h-5 text-purple-600" />
              <span className="text-sm font-medium text-purple-900">
                Progress: {completedToday}/{totalHabits} habits completed
              </span>
            </div>
            <div className="w-full bg-white/60 rounded-full h-3">
              <div 
                className="bg-gradient-to-r from-purple-500 to-pink-500 h-3 rounded-full transition-all duration-500"
                style={{ width: `${totalHabits > 0 ? (completedToday / totalHabits) * 100 : 0}%` }}
              ></div>
            </div>
          </div>
        )}
      </header>

      {/* Content */}
      <div className="px-4 py-6">
        {todayLoading ? (
          <div className="flex items-center justify-center py-12">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-purple-600"></div>
          </div>
        ) : todayHabits.length === 0 ? (
          <div className="text-center py-12">
            <div className="w-16 h-16 rounded-full bg-gradient-to-br from-purple-100 to-pink-100 flex items-center justify-center mx-auto mb-4">
              <Target className="w-8 h-8 text-purple-600" />
            </div>
            <h2 className="text-xl font-semibold text-gray-900 mb-2">No habits yet</h2>
            <p className="text-gray-600 mb-6 max-w-sm mx-auto">
              Start building positive habits that will transform your daily routine.
            </p>
            <button
              onClick={() => setShowAddForm(true)}
              className="bg-gradient-to-r from-purple-600 to-pink-600 text-white px-6 py-3 rounded-xl font-medium shadow-lg hover:shadow-xl transition-shadow"
            >
              Create Your First Habit
            </button>
          </div>
        ) : (
          <div className="space-y-3">
            {todayHabits.map((habit) => (
              <div
                key={habit.id}
                className={`p-4 rounded-2xl border transition-all ${
                  habit.completed
                    ? 'bg-gradient-to-r from-green-50 to-emerald-50 border-green-200'
                    : 'bg-white/80 border-purple-100 hover:border-purple-200'
                }`}
              >
                <div className="flex items-start gap-3">
                  <button
                    onClick={() => handleToggleHabit(habit.id, habit.completed)}
                    className="flex-shrink-0 mt-1"
                  >
                    {habit.completed ? (
                      <CheckCircle2 className="w-6 h-6 text-green-600" />
                    ) : (
                      <Circle className="w-6 h-6 text-gray-400 hover:text-purple-600 transition-colors" />
                    )}
                  </button>
                  
                  <div className="flex-1">
                    <h3 className={`font-medium ${
                      habit.completed ? 'text-green-900 line-through' : 'text-gray-900'
                    }`}>
                      {habit.name}
                    </h3>
                    {habit.description && (
                      <p className={`text-sm mt-1 ${
                        habit.completed ? 'text-green-700' : 'text-gray-600'
                      }`}>
                        {habit.description}
                      </p>
                    )}
                  </div>
                  
                  <div className={`text-xs px-2 py-1 rounded-full ${
                    habit.completed
                      ? 'bg-green-100 text-green-700'
                      : 'bg-gray-100 text-gray-500'
                  }`}>
                    {habit.completed ? 'Done' : 'Not Yet'}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Add Habit Modal */}
      {showAddForm && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl p-6 w-full max-w-sm shadow-2xl">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">Add New Habit</h2>
            
            <form onSubmit={handleCreateHabit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Habit Name *
                </label>
                <input
                  type="text"
                  value={newHabitName}
                  onChange={(e) => setNewHabitName(e.target.value)}
                  placeholder="e.g., Drink 8 glasses of water"
                  className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                  autoFocus
                  required
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Description (optional)
                </label>
                <textarea
                  value={newHabitDescription}
                  onChange={(e) => setNewHabitDescription(e.target.value)}
                  placeholder="Why is this habit important to you?"
                  rows={3}
                  className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent resize-none"
                />
              </div>
              
              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    setShowAddForm(false);
                    setNewHabitName('');
                    setNewHabitDescription('');
                  }}
                  className="flex-1 px-4 py-3 border border-gray-200 text-gray-700 rounded-xl hover:bg-gray-50 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={!newHabitName.trim() || createLoading}
                  className="flex-1 px-4 py-3 bg-gradient-to-r from-purple-600 to-pink-600 text-white rounded-xl disabled:opacity-50 hover:shadow-lg transition-shadow"
                >
                  {createLoading ? 'Creating...' : 'Create Habit'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <Navigation />
    </div>
  );
}
