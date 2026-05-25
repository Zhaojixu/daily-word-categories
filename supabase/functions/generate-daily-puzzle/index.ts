type PuzzleCategory = {
  name: string;
  words: string[];
  difficulty: "easy" | "medium" | "hard" | "tricky";
};

type PuzzlePayload = {
  date: string;
  words: string[];
  categories: PuzzleCategory[];
};

const puzzleSchema = {
  name: "daily_word_categories_puzzle",
  schema: {
    type: "object",
    additionalProperties: false,
    required: ["date", "words", "categories"],
    properties: {
      date: { type: "string", pattern: "^\\d{4}-\\d{2}-\\d{2}$" },
      words: {
        type: "array",
        minItems: 16,
        maxItems: 16,
        items: { type: "string", pattern: "^[A-Z][A-Z -]{1,18}$" }
      },
      categories: {
        type: "array",
        minItems: 4,
        maxItems: 4,
        items: {
          type: "object",
          additionalProperties: false,
          required: ["name", "words", "difficulty"],
          properties: {
            name: { type: "string" },
            words: {
              type: "array",
              minItems: 4,
              maxItems: 4,
              items: { type: "string" }
            },
            difficulty: { type: "string", enum: ["easy", "medium", "hard", "tricky"] }
          }
        }
      }
    }
  },
  strict: true
};

Deno.serve(async (request) => {
  if (request.method !== "POST") {
    return new Response("Method not allowed", { status: 405 });
  }

  const openaiKey = Deno.env.get("OPENAI_API_KEY");
  const supabaseUrl = Deno.env.get("SUPABASE_URL");
  const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");

  if (!openaiKey || !supabaseUrl || !serviceRoleKey) {
    return Response.json({ error: "Missing required secrets" }, { status: 500 });
  }

  const body = await request.json().catch(() => ({}));
  const date = typeof body.date === "string" ? body.date : new Date().toISOString().slice(0, 10);

  const response = await fetch("https://api.openai.com/v1/responses", {
    method: "POST",
    headers: {
      "Authorization": `Bearer ${openaiKey}`,
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      model: "gpt-5",
      reasoning: { effort: "minimal" },
      input: [
        {
          role: "system",
          content:
            "Create one original English word-category puzzle. The game has 16 unique uppercase words and exactly 4 hidden categories of 4 words each. Avoid offensive content, proper nouns that require niche knowledge, and categories that are too ambiguous."
        },
        {
          role: "user",
          content:
            `Generate the puzzle for ${date}. Return only JSON matching the schema. Make it solvable, elegant, and similar in difficulty spread to a daily newspaper word puzzle.`
        }
      ],
      text: {
        format: {
          type: "json_schema",
          ...puzzleSchema
        }
      }
    })
  });

  if (!response.ok) {
    return Response.json({ error: await response.text() }, { status: 502 });
  }

  const openaiResult = await response.json();
  const text = openaiResult.output_text ??
    openaiResult.output?.flatMap((item: { content?: { text?: string }[] }) => item.content ?? [])
      .map((item: { text?: string }) => item.text)
      .filter(Boolean)
      .join("");
  const puzzle = JSON.parse(text) as PuzzlePayload;

  const upsert = await fetch(`${supabaseUrl}/rest/v1/puzzles?on_conflict=date`, {
    method: "POST",
    headers: {
      "apikey": serviceRoleKey,
      "Authorization": `Bearer ${serviceRoleKey}`,
      "Content-Type": "application/json",
      "Prefer": "resolution=merge-duplicates,return=representation"
    },
    body: JSON.stringify({
      date: puzzle.date,
      words: puzzle.words,
      categories: puzzle.categories
    })
  });

  if (!upsert.ok) {
    return Response.json({ error: await upsert.text(), puzzle }, { status: 502 });
  }

  return Response.json({ ok: true, puzzle });
});
