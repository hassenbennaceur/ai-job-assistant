import { useState } from "react";

type Requirement = { skill: string; required: boolean; met: boolean; evidence: string };
type Result = { score: number; missing: string[]; requirements: Requirement[] };

export default function App() {
  const [cv, setCv] = useState<File | null>(null);
  const [job, setJob] = useState("");
  const [result, setResult] = useState<Result | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function analyze() {
    if (!cv) return;
    setLoading(true);
    setError("");
    setResult(null);
    const body = new FormData();
    body.append("cv", cv);
    body.append("job_text", job);
    try {
      const res = await fetch("/match", { method: "POST", body });
      const data = await res.json().catch(() => null);
      if (!res.ok || !data) throw new Error(data?.detail ?? `Request failed (${res.status})`);
      setResult(data);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main style={{ maxWidth: 700, margin: "2rem auto", padding: "0 1rem" }}>
      <h1>AI Job Assistant</h1>
      <p>
        <input type="file" accept=".pdf,.docx" onChange={(e) => setCv(e.target.files?.[0] ?? null)} />
      </p>
      <textarea
        rows={10}
        style={{ width: "100%" }}
        placeholder="Paste the full job description"
        value={job}
        onChange={(e) => setJob(e.target.value)}
      />
      <button onClick={analyze} disabled={!cv || !job.trim() || loading}>
        {loading ? "Analyzing..." : "Analyze"}
      </button>

      {error && <p role="alert">{error}</p>}

      {result && (
        <section>
          <h2>Match: {result.score}%</h2>
          <ul style={{ textAlign: "left" }}>
            {result.requirements.map((r, i) => (
              <li key={i}>
                {r.met ? "✅" : "❌"} <strong>{r.skill}</strong>
                {!r.required && " (nice to have)"}
                {r.evidence && <div><small>{r.evidence}</small></div>}
              </li>
            ))}
          </ul>
        </section>
      )}
    </main>
  );
}