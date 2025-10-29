import z from "zod";

// Habit schemas
export const HabitSchema = z.object({
  id: z.number(),
  name: z.string().min(1),
  description: z.string().nullable(),
  is_active: z.boolean(),
  created_at: z.string(),
  updated_at: z.string(),
});

export const CreateHabitSchema = z.object({
  name: z.string().min(1, "Habit name is required"),
  description: z.string().optional(),
});

export const HabitCheckInSchema = z.object({
  id: z.number(),
  habit_id: z.number(),
  check_in_date: z.string(),
  completed: z.boolean(),
  notes: z.string().nullable(),
  created_at: z.string(),
  updated_at: z.string(),
});

export const CreateCheckInSchema = z.object({
  habit_id: z.number(),
  check_in_date: z.string(),
  completed: z.boolean(),
  notes: z.string().optional(),
});

// Chat schemas
export const ChatMessageSchema = z.object({
  id: z.number(),
  role: z.enum(['user', 'assistant']),
  content: z.string(),
  created_at: z.string(),
  updated_at: z.string(),
});

export const SendMessageSchema = z.object({
  content: z.string().min(1, "Message cannot be empty"),
});

// Derived types
export type Habit = z.infer<typeof HabitSchema>;
export type CreateHabit = z.infer<typeof CreateHabitSchema>;
export type HabitCheckIn = z.infer<typeof HabitCheckInSchema>;
export type CreateCheckIn = z.infer<typeof CreateCheckInSchema>;
export type ChatMessage = z.infer<typeof ChatMessageSchema>;
export type SendMessage = z.infer<typeof SendMessageSchema>;
