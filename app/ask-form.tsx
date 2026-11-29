"use client";

import { useState } from "react";

type Answer = {
  result?: string;
  explanation?: string;
  sql?: string;
  data?: { columns?: string[]; rows?: unknown[] };
  lineage?: { text?: string };
  error?: string;
  decline_reason?: string;
};

// Rows come back as stored. Trim float noise (640.7800000000009) for display; integers stay exact.
function cell(v: unknown) {
  if (v == null) return "";
  if (typeof v === "number" && !Number.isInteger(v)) return String(Number(v.toPrecision(12)));
  return typeof v === "object" ? JSON.stringify(v) : String(v);
}

export default function AskForm() {
  const [busy, setBusy] = useState(false);
  const [answer, setAnswer] = useState<Answer | null>(null);
  const [failure, setFailure] = useState("");

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const q = String(new FormData(e.currentTarget).get("q") || "");
    setBusy(true);
    setAnswer(null);
    setFailure("");
    try {
      const res = await fetch("/api/ask", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ q }),
      });
      const body = await res.json().catch(() => ({}));
      if (res.ok) setAnswer(body);
      else setFailure(body.error || `Request failed (${res.status}).`);
    } catch {
      setFailure("Couldn't reach this app's server.");
    } finally {
      setBusy(false);
    }
  }

  const columns = answer?.data?.columns ?? [];
  const rows = answer?.data?.rows ?? [];

  return (
    <>
      <form onSubmit={onSubmit}>
        <input name="q" required maxLength={4096} placeholder="Ask a question about your data" aria-label="Your question" />
        <button type="submit" disabled={busy}>
          {busy ? "Asking…" : "Ask"}
        </button>
      </form>

      {failure && <p className="error">{failure}</p>}

      {answer && answer.result !== "success" && (
        <div className="notice">
          <strong>No answer.</strong> {answer.explanation || answer.error}
          {answer.decline_reason && <div className="muted">Reason: {answer.decline_reason}</div>}
        </div>
      )}

      {answer?.result === "success" && (
        <div className="answer">
          <p>{answer.explanation}</p>
          {answer.lineage?.text && <p className="muted">{answer.lineage.text}</p>}
          {answer.sql && (
            <>
              <h3>The query that ran</h3>
              <pre>{answer.sql}</pre>
            </>
          )}
          {columns.length > 0 && (
            <>
              <h3>Rows ({rows.length})</h3>
              <div className="scroll">
                <table>
                  <thead>
                    <tr>
                      {columns.map((c) => (
                        <th key={c}>{c}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {rows.map((r, i) => (
                      <tr key={i}>
                        {(Array.isArray(r) ? r : columns.map((c) => (r as Record<string, unknown>)[c])).map((v, j) => (
                          <td key={j}>{cell(v)}</td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          )}
        </div>
      )}
    </>
  );
}
