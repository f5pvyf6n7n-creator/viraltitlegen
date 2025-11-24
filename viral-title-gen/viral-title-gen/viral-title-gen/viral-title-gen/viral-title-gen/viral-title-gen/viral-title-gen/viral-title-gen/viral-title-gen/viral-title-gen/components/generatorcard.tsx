"use client";
import { useState } from "react";

export default function GeneratorCard() {
  const [topic, setTopic] = useState("");
  const [style, setStyle] = useState("Viral");
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState<string[]>([]);

  async function generate() {
    setLoading(true);
    setResults([]);
    try {
      const res = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ topic, style }),
      });
      const json = await res.json();
      // API returns array of lines or a single string
      const lines = Array.isArray(json.output)
        ? json.output
        : String(json.output).split(/\n+/).filter(Boolean);
      setResults(lines.slice(0, 50));
    } catch (e) {
      setResults(["Error generating — try again."]);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="p-6 bg-white rounded-lg shadow">
      <div className="space-y-3">
        <input
          className="w-full p-3 border"
          placeholder="Topic (e.g. deer hunting tips)"
          value={topic}
          onChange={(e) => setTopic(e.target.value)}
        />
        <select
          className="w-full p-3 border"
          value={style}
          onChange={(e) => setStyle(e.target.value)}
        >
          <option>Viral</option>
          <option>Funny</option>
          <option>Emotional</option>
          <option>Controversial</option>
          <option>Listicle</option>
        </select>

        <div className="flex gap-3">
          <button
            onClick={generate}
            className="px-4 py-2 bg-blue-600 text-white rounded"
            disabled={!topic || loading}
          >
            {loading ? "Generating..." : "Generate Titles"}
          </button>
          <a className="px-4 py-2 border rounded" href="/seo">
            SEO Examples
          </a>
        </div>

        <div>
          <h3 className="font-semibold">Results</h3>
          <ol className="list-decimal ml-5 space-y-2">
            {results.map((r, i) => (
              <li key={i} className="flex justify-between items-start gap-2">
                <span>{r}</span>
                <button
                  onClick={() => navigator.clipboard.writeText(r)}
                  className="ml-2 text-sm px-2 py-1 border rounded"
                >
                  Copy
                </button>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </div>
  );
}