import { useState } from "react";
import "./App.css";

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
    <main className="page">
      <header>
        <h1>AI Job Assistant</h1>
        <p>See how your CV matches a job before you apply.</p>
      </header>

      <div className="columns">
        <section className="panel">
          <label className="drop">
            <input type="file" accept=".pdf,.docx" onChange={(e) => setCv(e.target.files?.[0] ?? null)} />
            <strong>{cv ? cv.name : "Choose your CV"}</strong>
            <span>{cv ? "Click to change the file" : "PDF or DOCX"}</span>
          </label>

          <label className="field" htmlFor="job">Job description</label>
          <textarea
            id="job"
            rows={12}
            placeholder="Paste the full job description"
            value={job}
            onChange={(e) => setJob(e.target.value)}
          />
          <button onClick={analyze} disabled={!cv || !job.trim() || loading}>
            {loading ? "Comparing..." : "Compare CV to job"}
          </button>
          {error && <p className="error" role="alert">{error}</p>}
        </section>

        <section className="panel" aria-live="polite">
          {!result && (
            <p className="empty">{loading ? "Reading your CV and the job..." : "Your match report will appear here."}</p>
          )}
          {result && (
            <>
              <h2><span className="score">{result.score}%</span> match</h2>
              <div className="bar"><div style={{ width: `${result.score}%` }} /></div>
              <p>{result.requirements.length - result.missing.length} of {result.requirements.length} requirements found in your CV</p>
              <ul>
                {result.requirements.map((r, i) => (
                  <li key={i} className={r.met ? "met" : "miss"}>
                    <div>
                      <strong>{r.skill}</strong>
                      <span className="tag">{r.met ? "Found" : "Missing"}{!r.required && ", nice to have"}</span>
                    </div>
                    {r.evidence && <q>{r.evidence}</q>}
                  </li>
                ))}
              </ul>
            </>
          )}
        </section>
      </div>
    </main>
  );
}
