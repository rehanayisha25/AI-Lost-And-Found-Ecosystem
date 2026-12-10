"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { AlertTriangle, CheckCircle2, Lock, ShieldCheck } from "lucide-react";

interface Question {
  id: string;
  questionText: string;
  orderIndex: number;
  answers: {
    id: string;
    answerText: string;
    isConsistent: boolean;
    evaluatorNotes: string;
  }[];
}

export default function OwnershipVerificationPage() {
  const params = useParams<{ matchId: string }>();
  const [questions, setQuestions] = useState<Question[]>([]);
  const [matchTitle, setMatchTitle] = useState("");
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState<{
    verified: boolean;
    consistentCount: number;
    totalQuestions: number;
  } | null>(null);

  useEffect(() => {
    fetch(`/api/matches/${params.matchId}`)
      .then(async (r) => {
        const d = await r.json();
        if (!r.ok) throw new Error(d.error || "Unable to load verification questions");
        setQuestions(d.match.questions || []);
        setMatchTitle(d.match.lostItem?.title || "Matched Item");
      })
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, [params.matchId]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError("");
    try {
      const payload = {
        answers: questions.map((q) => ({
          questionId: q.id,
          answerText: answers[q.id] || "",
        })),
      };
      const res = await fetch(`/api/verification/${params.matchId}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Submission failed");
      setResult(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to submit answers");
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <div className="mx-auto max-w-2xl px-4 py-12 text-sm text-slate-500">Loading verification questions...</div>;

  return (
    <div className="mx-auto max-w-2xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-blue-700">
            <ShieldCheck className="h-6 w-6" />
          </div>
          <div>
            <h1 className="text-xl font-extrabold text-slate-900">
              Private Ownership Verification
            </h1>
            <p className="text-xs text-slate-500">Item: {matchTitle}</p>
          </div>
        </div>

        <div className="mt-4 flex items-start gap-2 rounded-xl border border-blue-100 bg-blue-50/70 p-3 text-xs text-blue-900">
          <Lock className="mt-0.5 h-4 w-4 shrink-0" />
          <span>
            Your answers are evaluated privately against withheld details and are never displayed publicly.
          </span>
        </div>

        {error && (
          <div role="alert" className="mt-4 rounded-xl border border-red-200 bg-red-50 px-4 py-2.5 text-xs font-medium text-red-700">
            {error}
          </div>
        )}

        {result ? (
          <div className="mt-6 space-y-4">
            <div
              className={`rounded-2xl border p-5 ${
                result.verified
                  ? "border-emerald-200 bg-emerald-50/70 text-emerald-900"
                  : "border-amber-200 bg-amber-50/70 text-amber-900"
              }`}
            >
              <div className="flex items-center gap-2 font-bold">
                {result.verified ? (
                  <CheckCircle2 className="h-5 w-5 text-emerald-600" />
                ) : (
                  <AlertTriangle className="h-5 w-5 text-amber-600" />
                )}
                {result.verified
                  ? `Ownership Verified (${result.consistentCount}/${result.totalQuestions} answers matched)`
                  : `Flagged for Admin Review (${result.consistentCount}/${result.totalQuestions} answers matched)`}
              </div>
              <p className="mt-1.5 text-xs">
                {result.verified
                  ? "You can now coordinate a safe public handover in Recovery Tracking."
                  : "An administrator will review your answers against the finder's private notes."}
              </p>
            </div>
            <Link
              href="/recovery-tracking"
              className="inline-block rounded-xl bg-blue-700 px-5 py-2.5 text-sm font-semibold text-white"
            >
              Go to Recovery Tracking &rarr;
            </Link>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-6 space-y-5">
            {questions.map((q, idx) => (
              <div key={q.id}>
                <label
                  htmlFor={`q-${q.id}`}
                  className="block text-sm font-bold text-slate-800"
                >
                  {idx + 1}. {q.questionText}
                </label>
                <input
                  id={`q-${q.id}`}
                  required
                  value={answers[q.id] || ""}
                  onChange={(e) => setAnswers({ ...answers, [q.id]: e.target.value })}
                  placeholder="Enter your private answer..."
                  className="mt-1.5 w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm"
                />
              </div>
            ))}

            <button
              type="submit"
              disabled={submitting || questions.length === 0}
              className="w-full rounded-xl bg-blue-700 py-2.5 text-sm font-semibold text-white hover:bg-blue-800 disabled:opacity-50"
            >
              {submitting ? "Evaluating Ownership..." : "Submit Verification Answers"}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
