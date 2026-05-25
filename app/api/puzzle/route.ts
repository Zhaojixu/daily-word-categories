import { NextResponse } from "next/server";
import { getPuzzle } from "@/lib/supabase";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const date = searchParams.get("date") || new Date().toISOString().slice(0, 10);
  const puzzle = await getPuzzle(date);

  return NextResponse.json(puzzle);
}
