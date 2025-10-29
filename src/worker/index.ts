import { Hono } from "hono";
import { cors } from "hono/cors";
import OpenAI from "openai";
import { 
  CreateHabitSchema, 
  CreateCheckInSchema,
  SendMessageSchema 
} from "@/shared/types";

const app = new Hono<{ Bindings: Env }>();

app.use("*", cors());

// Get all habits
app.get("/api/habits", async (c) => {
  try {
    const db = c.env.DB;
    const habits = await db.prepare(`
      SELECT * FROM habits 
      WHERE is_active = 1 
      ORDER BY created_at DESC
    `).all();
    
    return c.json(habits.results);
  } catch (error) {
    console.error("Error fetching habits:", error);
    return c.json({ error: "Failed to fetch habits" }, 500);
  }
});

// Create a new habit
app.post("/api/habits", async (c) => {
  try {
    const body = await c.req.json();
    const validatedData = CreateHabitSchema.parse(body);
    
    const db = c.env.DB;
    const result = await db.prepare(`
      INSERT INTO habits (name, description, created_at, updated_at)
      VALUES (?, ?, datetime('now'), datetime('now'))
    `).bind(
      validatedData.name,
      validatedData.description || null
    ).run();
    
    const habit = await db.prepare(`
      SELECT * FROM habits WHERE id = ?
    `).bind(result.meta.last_row_id).first();
    
    return c.json(habit);
  } catch (error) {
    console.error("Error creating habit:", error);
    return c.json({ error: "Failed to create habit" }, 500);
  }
});

// Get today's check-ins for all habits
app.get("/api/habits/today", async (c) => {
  try {
    const db = c.env.DB;
    const today = new Date().toISOString().split('T')[0];
    
    const result = await db.prepare(`
      SELECT 
        h.id,
        h.name,
        h.description,
        COALESCE(hc.completed, 0) as completed,
        COALESCE(hc.notes, '') as notes,
        hc.id as check_in_id
      FROM habits h
      LEFT JOIN habit_check_ins hc ON h.id = hc.habit_id AND hc.check_in_date = ?
      WHERE h.is_active = 1
      ORDER BY h.created_at DESC
    `).bind(today).all();
    
    return c.json(result.results);
  } catch (error) {
    console.error("Error fetching today's habits:", error);
    return c.json({ error: "Failed to fetch today's habits" }, 500);
  }
});

// Create or update a check-in
app.post("/api/check-ins", async (c) => {
  try {
    const body = await c.req.json();
    const validatedData = CreateCheckInSchema.parse(body);
    
    const db = c.env.DB;
    
    // Check if check-in already exists for this habit and date
    const existing = await db.prepare(`
      SELECT id FROM habit_check_ins 
      WHERE habit_id = ? AND check_in_date = ?
    `).bind(validatedData.habit_id, validatedData.check_in_date).first();
    
    if (existing) {
      // Update existing check-in
      await db.prepare(`
        UPDATE habit_check_ins 
        SET completed = ?, notes = ?, updated_at = datetime('now')
        WHERE id = ?
      `).bind(
        validatedData.completed,
        validatedData.notes || null,
        existing.id
      ).run();
      
      const updated = await db.prepare(`
        SELECT * FROM habit_check_ins WHERE id = ?
      `).bind(existing.id).first();
      
      return c.json(updated);
    } else {
      // Create new check-in
      const result = await db.prepare(`
        INSERT INTO habit_check_ins (habit_id, check_in_date, completed, notes, created_at, updated_at)
        VALUES (?, ?, ?, ?, datetime('now'), datetime('now'))
      `).bind(
        validatedData.habit_id,
        validatedData.check_in_date,
        validatedData.completed,
        validatedData.notes || null
      ).run();
      
      const checkIn = await db.prepare(`
        SELECT * FROM habit_check_ins WHERE id = ?
      `).bind(result.meta.last_row_id).first();
      
      return c.json(checkIn);
    }
  } catch (error) {
    console.error("Error creating/updating check-in:", error);
    return c.json({ error: "Failed to create/update check-in" }, 500);
  }
});

// Get chat history
app.get("/api/chat", async (c) => {
  try {
    const db = c.env.DB;
    const messages = await db.prepare(`
      SELECT * FROM chat_messages 
      ORDER BY created_at ASC
      LIMIT 50
    `).all();
    
    return c.json(messages.results);
  } catch (error) {
    console.error("Error fetching chat history:", error);
    return c.json({ error: "Failed to fetch chat history" }, 500);
  }
});

// Send a message to AI coach
app.post("/api/chat", async (c) => {
  try {
    const body = await c.req.json();
    const validatedData = SendMessageSchema.parse(body);
    
    const db = c.env.DB;
    
    // Save user message
    await db.prepare(`
      INSERT INTO chat_messages (role, content, created_at, updated_at)
      VALUES (?, ?, datetime('now'), datetime('now'))
    `).bind('user', validatedData.content).run();
    
    // Get today's habit status for context
    const today = new Date().toISOString().split('T')[0];
    const todayHabits = await db.prepare(`
      SELECT 
        h.name,
        COALESCE(hc.completed, 0) as completed
      FROM habits h
      LEFT JOIN habit_check_ins hc ON h.id = hc.habit_id AND hc.check_in_date = ?
      WHERE h.is_active = 1
    `).bind(today).all();
    
    const completedHabits = todayHabits.results?.filter(h => h.completed).length || 0;
    const totalHabits = todayHabits.results?.length || 0;
    
    // Create context for the AI
    let habitContext = "";
    if (totalHabits > 0) {
      habitContext = `The user has ${totalHabits} habits and completed ${completedHabits} today. `;
      if (completedHabits === totalHabits) {
        habitContext += "They completed all their habits today!";
      } else if (completedHabits > totalHabits / 2) {
        habitContext += "They are making good progress today.";
      } else if (completedHabits > 0) {
        habitContext += "They started well today.";
      } else {
        habitContext += "They haven't completed any habits yet today.";
      }
    } else {
      habitContext = "The user has not created any habits yet.";
    }
    
    // Initialize OpenAI client
    const openai = new OpenAI({
      apiKey: c.env.OPENAI_API_KEY,
    });
    
    // Call OpenAI API
    const completion = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [
        {
          role: "system",
          content: `You are an AI habit coach. Be direct, concise, and actionable. Keep responses under 40 words. Skip pleasantries. Focus on one clear insight or action. ${habitContext}`
        },
        {
          role: "user",
          content: validatedData.content
        }
      ],
      max_tokens: 80,
      temperature: 0.7
    });
    
    const aiMessage = completion.choices[0].message.content;
    
    if (!aiMessage) {
      throw new Error("No response from OpenAI");
    }
    
    // Save AI response
    await db.prepare(`
      INSERT INTO chat_messages (role, content, created_at, updated_at)
      VALUES (?, ?, datetime('now'), datetime('now'))
    `).bind('assistant', aiMessage).run();
    
    return c.json({ message: aiMessage });
  } catch (error) {
    console.error("Error processing chat message:", error);
    return c.json({ error: "Failed to process message" }, 500);
  }
});

export default app;
