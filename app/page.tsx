"use client";

import { useEffect, useMemo, useState } from "react";
import { fallbackPuzzle, type Puzzle } from "@/lib/supabase";

function today() {
  return new Date().toLocaleDateString("en-CA");
}

export default function Home() {
  const [livePuzzle, setLivePuzzle] = useState<Puzzle>(fallbackPuzzle);
  const [selected, setSelected] = useState<string[]>(["COMET", "LATTE", "DENIM"]);
  const solved = livePuzzle.categories.slice(0, 1);
  const remainingWords = useMemo(
    () => livePuzzle.words.filter((word) => !solved.some((category) => category.words.includes(word))),
    [livePuzzle.words, solved]
  );

  useEffect(() => {
    fetch(`/api/puzzle?date=${today()}`)
      .then((response) => response.json())
      .then((data: Puzzle) => setLivePuzzle(data))
      .catch(() => setLivePuzzle(fallbackPuzzle));
  }, []);

  function toggleWord(word: string) {
    setSelected((current) =>
      current.includes(word)
        ? current.filter((item) => item !== word)
        : current.length < 4
          ? [...current, word]
          : current
    );
  }

  return (
    <main className="screen">
      <section className="panel">
        <header className="topbar">
          <div>
            <span className="eyebrow">Today · {today()}</span>
            <h1>Daily Grid</h1>
          </div>
          <div className="status">
            <div className="pill">Lv 4</div>
            <div className="pill">7:42</div>
          </div>
        </header>

        <div className="intro">
          <span>Sort 16 words into four hidden groups. A quiet neon ritual for the morning.</span>
          <span className="mistakes">
            Misses
            <span className="dots" aria-label="3 mistakes remaining">
              <i className="dot" />
              <i className="dot" />
              <i className="dot" />
            </span>
          </span>
        </div>

        <div className="solved">
          {solved.map((category) => (
            <div className="category" key={category.name}>
              <b>{category.name}</b>
              <span>{category.words.join(" · ")}</span>
            </div>
          ))}
        </div>

        <div className="grid" aria-label="Word grid">
          {remainingWords.map((word) => (
            <button
              className={`word ${selected.includes(word) ? "selected" : ""}`}
              key={word}
              onClick={() => toggleWord(word)}
              type="button"
            >
              {word}
            </button>
          ))}
        </div>

        <div className="controls">
          <button className="action" type="button">Shuffle</button>
          <button className="action" type="button" onClick={() => setSelected([])}>Clear</button>
          <button className="action primary" type="button">Check</button>
        </div>

        <div className="meta">
          <div className="meta-card"><b>Daily</b>New puzzle at 6:00</div>
          <div className="meta-card"><b>Stats</b>Track solved days</div>
        </div>
      </section>
    </main>
  );
}
