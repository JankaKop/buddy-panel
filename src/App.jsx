import { useState } from "react";

// ⚙️ Nastav svoju API URL tu (alebo ju načítaj z env premenných pri builde)
const API_URL = "https://buddy-canva-api.vercel.app/api/ask"; // ← nahraď vlastnou, ak chceš

export default function BuddyPanel() {
  const [preset, setPreset] = useState<string>("hooks");
  const [input, setInput] = useState<string>("");
  const [answer, setAnswer] = useState<string>("");
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string>("");

  const presets: Record<string, string> = {
    hooks: "Napíš 5 chytľavých hookov (jednoriadkové) pre Reel o Canve na tému: ",
    captions: "Napíš 3 krátke popisy k Reel (max 120 znakov) na tému: ",
    cta: "Navrhni 5 rôznych CTA pre moje publikum v štýle Janky (priateľsky, povzbudivo) k téme: ",
    checklist: "Vytvor kontrolný zoznam krokov (5–8 bodov) pre tému: ",
  };

  const finalPrompt = (raw: string) => {
    const base = presets[preset] || "";
    // štýl Janky – stručne, štruktúrovane, povzbudivo
    return (
      `${base}${raw}.\n` +
      `Prosím odpovedaj stručne, prehľadne v odrážkach, po slovensky, s jedným mini-tipom na záver.`
    );
  };

  async function askBuddy() {
    setError("");
    setAnswer("");
    const text = input.trim();
    if (!text) {
      setError("Napíš najprv tému alebo otázku.");
      return;
    }
    setLoading(true);
    try {
      const res = await fetch(API_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt: finalPrompt(text) }),
      });

      if (!res.ok) {
        const msg = await res.text();
        throw new Error(`HTTP ${res.status}: ${msg}`);
      }
      const data = await res.json();
      setAnswer(data.answer || JSON.stringify(data));
    } catch (e: any) {
      setError(e?.message || "Neznáma chyba");
    } finally {
      setLoading(false);
    }
  }

  async function copyAnswer() {
    if (!answer) return;
    try {
      await navigator.clipboard.writeText(answer);
    } catch {
      // ignoruj; v niektorých prostrediach clipboard nemusí byť povolený
    }
  }

  return (
    <div className="w-full h-full p-4 bg-white text-gray-900 space-y-4">
      <header className="space-y-1">
        <h1 className="text-xl font-bold">Buddy AI panel</h1>
        <p className="text-sm text-gray-500">Rýchle texty pre Canvu – hooky, popisy, CTA, checklisty.</p>
      </header>

      <section className="space-y-2">
        <label className="text-sm font-medium">Režim</label>
        <div className="flex gap-2 flex-wrap">
          {Object.keys(presets).map((key) => (
            <button
              key={key}
              onClick={() => setPreset(key)}
              className={
                "px-3 py-1 rounded-full border text-sm " +
                (preset === key
                  ? "bg-gray-900 text-white border-gray-900"
                  : "bg-white text-gray-700 border-gray-300 hover:bg-gray-50")
              }
            >
              {key}
            </button>
          ))}
        </div>
      </section>

      <section className="space-y-2">
        <label className="text-sm font-medium">Tvoja téma / zadanie</label>
        <textarea
          className="w-full min-h-[120px] rounded-xl border border-gray-300 p-3 outline-none focus:ring-2 focus:ring-gray-900"
          placeholder="Napr.: Novinky v Canve – zdieľanie Brand Kitu, Magic Studio, šablóny pre Reels…"
          value={input}
          onChange={(e) => setInput(e.target.value)}
        />
      </section>

      <div className="flex gap-2">
        <button
          onClick={askBuddy}
          disabled={loading}
          className="px-4 py-2 rounded-xl bg-gray-900 text-white text-sm disabled:opacity-60"
        >
          {loading ? "Generujem…" : "Vygeneruj obsah"}
        </button>
        <button
          onClick={() => { setAnswer(""); setInput(""); setError(""); }}
          className="px-4 py-2 rounded-xl border border-gray-300 text-sm hover:bg-gray-50"
        >
          Reset
        </button>
      </div>

      {error && (
        <div className="text-sm text-red-600 bg-red-50 border border-red-200 p-3 rounded-xl">
          Chyba: {error}
        </div>
      )}

      {answer && (
        <section className="space-y-2">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold">Výsledok</h2>
            <button
              onClick={copyAnswer}
              className="text-xs px-3 py-1 rounded-full border border-gray-300 hover:bg-gray-50"
              title="Skopírovať do schránky"
            >
              Copy
            </button>
          </div>
          <pre className="whitespace-pre-wrap text-sm bg-gray-50 p-3 rounded-xl border border-gray-200 max-h-72 overflow-auto">{answer}</pre>
          <p className="text-xs text-gray-500">Tip: stlač <b>Ctrl+V</b> v Canve a vlož výstup priamo do textového poľa.</p>
        </section>
      )}

      {!answer && !loading && (
        <p className="text-xs text-gray-400">Tip: Skús režim „hooks“ a zadaj tému Reels, napr. „5 efektov v Canve, ktoré ušetria čas“.</p>
      )}
    </div>
  );
}
