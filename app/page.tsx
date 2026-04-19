"use client";
import { useState } from "react";

export default function Home() {
  const [debts, setDebts] = useState("");
  const [monthlyIncome, setMonthlyIncome] = useState("");
  const [extraPayment, setExtraPayment] = useState("");
  const [strategy, setStrategy] = useState("avalanche");
  const [result, setResult] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);

  const generate = async () => {
    if (!debts || !monthlyIncome) { setError("Please enter your debts and monthly income."); return; }
    setLoading(true);
    setError("");
    setResult("");
    try {
      const res = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ inputs: { debts, monthlyIncome, extraPayment, strategy } }),
      });
      const data = await res.json();
      if (!res.ok) { setError(data.error || "Something went wrong."); return; }
      setResult(data.result || "");
    } catch { setError("Failed to connect to the solver."); }
    finally { setLoading(false); }
  };

  const copyResult = () => {
    navigator.clipboard.writeText(result);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <main className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-950 to-gray-900 text-gray-100">
      <header className="border-b border-red-500/20 bg-gray-900/80 backdrop-blur-md sticky top-0 z-10">
        <div className="max-w-5xl mx-auto px-6 py-5 flex items-center gap-3">
          <span className="text-3xl">🔨</span>
          <div>
            <h1 className="text-xl font-bold text-red-400">AI Debt Payoff Solver</h1>
            <p className="text-xs text-gray-400">Snowball & Avalanche powered by DeepSeek AI</p>
          </div>
        </div>
      </header>

      <div className="max-w-5xl mx-auto px-6 py-10">
        <div className="text-center mb-10">
          <h2 className="text-4xl font-extrabold text-white">Crush your debt with a proven strategy 🔨</h2>
          <p className="text-gray-400 text-sm max-w-lg mx-auto mt-2">
            Enter your debts and income — get a personalized payoff plan with interest savings.
          </p>
        </div>

        <div className="grid md:grid-cols-2 gap-8">
          <div className="bg-gray-800/60 border border-red-500/20 rounded-2xl p-6 space-y-5">
            <h3 className="font-bold text-red-400 text-sm uppercase tracking-wide">Your Debts & Income</h3>

            <div>
              <label className="block text-xs font-semibold text-gray-300 mb-1.5">💳 Your Debts *</label>
              <textarea value={debts} onChange={(e) => setDebts(e.target.value)}
                placeholder="e.g. Credit Card A: $5,000 @ 22% APR, min $100&#10;Student Loan: $25,000 @ 6% APR, min $280&#10;Car Loan: $12,000 @ 7% APR, min $300"
                rows={5}
                className="w-full rounded-xl border border-gray-700 bg-gray-900 px-4 py-2.5 text-sm text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-red-500 resize-none" />
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-300 mb-1.5">💰 Monthly Take-Home Income ($) *</label>
              <input type="number" min="0" value={monthlyIncome} onChange={(e) => setMonthlyIncome(e.target.value)}
                placeholder="5000"
                className="w-full rounded-xl border border-gray-700 bg-gray-900 px-4 py-2.5 text-sm text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-red-500" />
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-300 mb-1.5">💵 Extra Monthly Payment ($)</label>
              <input type="number" min="0" value={extraPayment} onChange={(e) => setExtraPayment(e.target.value)}
                placeholder="200"
                className="w-full rounded-xl border border-gray-700 bg-gray-900 px-4 py-2.5 text-sm text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-red-500" />
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-300 mb-1.5">🎯 Payoff Strategy</label>
              <div className="flex gap-2">
                {[["avalanche","Avalanche (High Interest)"],["snowball","Snowball (Small Balance)"],["hybrid","Hybrid"]].map(([val, label]) => (
                  <button key={val} onClick={() => setStrategy(val)}
                    className={`flex-1 py-2 rounded-lg text-xs font-medium transition-all ${strategy === val ? "bg-red-500 text-white shadow-lg shadow-red-500/25" : "bg-gray-700 text-gray-300 hover:bg-gray-600"}`}>
                    {label}
                  </button>
                ))}
              </div>
            </div>

            <button onClick={generate} disabled={loading}
              className="w-full py-3.5 rounded-xl bg-red-500 hover:bg-red-400 text-white font-bold text-sm shadow-lg hover:shadow-red-500/25 transition-all disabled:opacity-60 flex items-center justify-center gap-2">
              {loading ? <><span className="animate-spin">⚙️</span> Calculating payoff plan...</> : <>🔨 Solve My Debt</>}
            </button>
            {error && <div className="bg-red-900/30 border border-red-700 rounded-xl px-4 py-3 text-sm text-red-400">{error}</div>}
          </div>

          <div>
            {result ? (
              <div className="bg-gray-800/60 border border-red-500/20 rounded-2xl overflow-hidden">
                <div className="bg-gradient-to-r from-red-600 to-rose-600 px-6 py-4 flex items-center justify-between">
                  <h3 className="text-white font-bold text-sm">🔨 Your Payoff Plan</h3>
                  <button onClick={copyResult}
                    className="text-xs text-white/90 hover:text-white bg-white/20 hover:bg-white/30 px-3 py-1.5 rounded-lg transition-all">
                    {copied ? "✅ Copied!" : "📋 Copy"}
                  </button>
                </div>
                <div className="px-6 py-5">
                  <pre className="text-gray-300 text-sm whitespace-pre-wrap font-sans leading-relaxed">{result}</pre>
                </div>
              </div>
            ) : (
              <div className="bg-gray-800/60 border border-gray-700 rounded-2xl p-8 text-center h-full flex flex-col justify-center items-center">
                <span className="text-5xl mb-4">🔨</span>
                <p className="text-base font-medium text-gray-400">No plan yet</p>
                <p className="text-xs text-gray-500 mt-1">Enter your debts and click Solve</p>
              </div>
            )}
          </div>
        </div>
        <p className="text-center text-xs text-gray-600 mt-10 pb-4">AI Debt Payoff Solver · {new Date().getFullYear()} · For educational purposes only</p>
      </div>
    </main>
  );
}
