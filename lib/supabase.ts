import { createClient } from "@supabase/supabase-js";

export type PuzzleCategory = {
  name: string;
  words: string[];
  difficulty?: "easy" | "medium" | "hard" | "tricky";
};

export type Puzzle = {
  date: string;
  words: string[];
  categories: PuzzleCategory[];
};

export const fallbackPuzzle: Puzzle = {
  date: new Date().toISOString().slice(0, 10),
  words: [
    "COMET",
    "ORBIT",
    "NOVA",
    "ECLIPSE",
    "LATTE",
    "ESPRESSO",
    "MOCHA",
    "CORTADO",
    "DENIM",
    "LINEN",
    "SATIN",
    "TWEED",
    "RISING",
    "FALLING",
    "TURNING",
    "DRIFTING"
  ],
  categories: [
    { name: "CELESTIAL", words: ["COMET", "ORBIT", "NOVA", "ECLIPSE"], difficulty: "easy" },
    { name: "COFFEE", words: ["LATTE", "ESPRESSO", "MOCHA", "CORTADO"], difficulty: "medium" },
    { name: "FABRICS", words: ["DENIM", "LINEN", "SATIN", "TWEED"], difficulty: "medium" },
    { name: "VERBS ENDING IN -ING", words: ["RISING", "FALLING", "TURNING", "DRIFTING"], difficulty: "tricky" }
  ]
};

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

export const supabase =
  supabaseUrl && supabaseAnonKey
    ? createClient(supabaseUrl, supabaseAnonKey, {
        auth: { persistSession: true, autoRefreshToken: true }
      })
    : null;

export async function getPuzzle(date: string): Promise<Puzzle> {
  if (!supabase) return fallbackPuzzle;

  const { data, error } = await supabase
    .from("puzzles")
    .select("date, words, categories")
    .eq("date", date)
    .maybeSingle();

  if (error || !data) return fallbackPuzzle;

  return {
    date: data.date,
    words: data.words as string[],
    categories: data.categories as PuzzleCategory[]
  };
}
