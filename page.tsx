import Link from "next/link";
import { notFound } from "next/navigation";
import AppShell from "@/components/AppShell";
import CircuitDiagram from "@/components/CircuitDiagram";
import { ALGORITHMS, algorithmByKey } from "@/lib/quantum/algorithms";
import { formatAmplitude } from "@/lib/quantum/complex";
import { simulateCircuit } from "@/lib/quantum/simulate";
import { getCurrentUser } from "@/lib/auth";
import { effectivePlan, planLimits } from "@/lib/plans";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ key: string }> }) {
  const { key } = await params;
  const algorithm = algorithmByKey(key);
  return { title: algorithm ? algorithm.title : "Algorithm" };
}

export default async function AlgorithmDetailPage({ params }: { params: Promise<{ key: string }> }) {
  const { key } = await params;
  const algorithm = algorithmByKey(key);
  if (!algorithm) notFound();

  const user = await getCurrentUser();
  const limits = planLimits(effectivePlan(user));
  const circuit = algorithm.build();
  const result = simulateCircuit(circuit, { seed: algorithm.defaultSeed, trace: false });
  const report = algorithm.analyze ? algorithm.analyze(result) : null;
  const topAmplitudes = [...result.amplitudes].sort((a, b) => b.probability - a.probability).slice(0, 8);
  const requiresMoreQubits = circuit.qubits > limits.maxQubits;

  return (
    <AppShell>
      <div className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6">
        <Link href="/algorithms" className="text-xs text-slate-500 hover:text-slate-300">
          ← Algorithm library
        </Link>
        <div className="mt-4 flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="text-[11px] uppercase tracking-[0.25em] text-cyan-300/80">{algorithm.category}</p>
            <h1 className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl">{algorithm.title}</h1>
            <p className="mt-2 max-w-2xl text-sm text-slate-400">{algorithm.tagline}</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Link href={`/lab?algorithm=${algorithm.key}`} className={["btn !px-4 !py-2 !text-xs", requiresMoreQubits ? "btn-ghost" : "btn-primary"].join(" ")}>
              {requiresMoreQubits ? "Premium only (12 qubits)" : "Open in workbench"}
            </Link>
          </div>
        </div>

        <div className="mt-8 grid gap-4 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
          <section className="glass rounded-2xl p-5">
            <h2 className="text-sm font-semibold uppercase tracking-widest text-slate-400">How it works</h2>
            <p className="mt-3 text-sm leading-relaxed text-slate-300">{algorithm.overview}</p>
            <ol className="mt-5 space-y-3">
              {algorithm.narrative.map((step, index) => (
                <li key={index} className="flex gap-3">
                  <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-cyan-400/25 to-violet-500/25 text-[11px] font-bold text-cyan-200">
                    {index + 1}
                  </span>
                  <div>
                    <p className="text-sm font-semibold text-slate-200">{step.title}</p>
                    <p className="mt-1 text-xs leading-relaxed text-slate-400">{step.body}</p>
                  </div>
                </li>
              ))}
            </ol>
            <p className="mt-5 text-[11px] leading-relaxed text-slate-500">
              Reference: {algorithm.reference.label} —{" "}
              <a className="text-cyan-300 hover:text-cyan-200" href={algorithm.reference.url} target="_blank" rel="noreferrer">
                {algorithm.reference.url}
              </a>
            </p>
          </section>

          <section className="glass rounded-2xl p-5">
            <h2 className="text-sm font-semibold uppercase tracking-widest text-slate-400">Exact results (live run)</h2>
            <div className="mt-3 space-y-1.5 font-mono text-[11px]">
              <div className="flex items-center justify-between rounded-lg border border-[#1e2a4f] bg-[#070b1a]/70 px-3 py-1.5">
                <span className="text-slate-500">qubits</span>
                <span className="text-slate-200">{circuit.qubits}</span>
              </div>
              <div className="flex items-center justify-between rounded-lg border border-[#1e2a4f] bg-[#070b1a]/70 px-3 py-1.5">
                <span className="text-slate-500">gates</span>
                <span className="text-slate-200">{circuit.gates.length}</span>
              </div>
              <div className="flex items-center justify-between rounded-lg border border-[#1e2a4f] bg-[#070b1a]/70 px-3 py-1.5">
                <span className="text-slate-500">‖ψ‖</span>
                <span className="text-slate-200">{result.norm.toFixed(15)}</span>
              </div>
              <div className="flex items-center justify-between rounded-lg border border-[#1e2a4f] bg-[#070b1a]/70 px-3 py-1.5">
                <span className="text-slate-500">total entropy</span>
                <span className="text-slate-200">{result.totalEntropy.toFixed(6)} bits</span>
              </div>
            </div>

            <p className="mt-4 text-[11px] uppercase tracking-widest text-slate-500">Most probable outcomes</p>
            <div className="mt-2 space-y-1.5">
              {topAmplitudes.map((amp) => (
                <div key={amp.basis} className="rounded-lg border border-[#1e2a4f] bg-[#070b1a]/70 px-3 py-1.5">
                  <div className="flex items-center justify-between font-mono text-[11px]">
                    <span className="text-slate-200">|{amp.basis}⟩</span>
                    <span className="text-cyan-300">{(amp.probability * 100).toFixed(4)}%</span>
                  </div>
                  <p className="mt-0.5 font-mono text-[10px] text-slate-500">{formatAmplitude([amp.re, amp.im], 6)}</p>
                </div>
              ))}
            </div>
          </section>
        </div>

        <section className="glass mt-4 rounded-2xl p-5">
          <h2 className="text-sm font-semibold uppercase tracking-widest text-slate-400">Reference circuit</h2>
          <p className="mt-2 text-xs text-slate-500">
            {circuit.qubits} qubits · {circuit.gates.length} gates · columns are time steps, two-qubit gates are drawn with control dots and
            a vertical connector.
          </p>
          <div className="mt-3">
            <CircuitDiagram circuit={circuit} />
          </div>
        </section>

        {report ? (
          <section className="glass mt-4 rounded-2xl p-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-sm font-semibold uppercase tracking-widest text-slate-400">{report.title}</h2>
              <span
                className={[
                  "rounded-full px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider",
                  report.success ? "bg-emerald-500/15 text-emerald-300" : "bg-amber-500/15 text-amber-200",
                ].join(" ")}
              >
                {report.success ? "matches theory" : "outcome dependent"}
              </span>
            </div>
            <div className="mt-3 grid gap-2 sm:grid-cols-2">
              {report.rows.map((row) => (
                <div key={row.label} className="rounded-xl border border-[#1e2a4f] bg-[#070b1a]/70 px-3 py-2">
                  <p className="text-[11px] text-slate-500">{row.label}</p>
                  <p className="mt-0.5 font-mono text-sm text-slate-100">{row.value}</p>
                  {row.hint ? <p className="mt-0.5 text-[10px] text-slate-500">{row.hint}</p> : null}
                </div>
              ))}
            </div>
            <p className="mt-3 text-xs text-slate-400">{report.successLabel}</p>
            <ol className="mt-3 space-y-2">
              {report.steps.map((step, index) => (
                <li key={index} className="flex gap-2 text-xs leading-relaxed text-slate-300">
                  <span className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-cyan-400/15 text-[9px] font-bold text-cyan-200">
                    {index + 1}
                  </span>
                  <span>{step}</span>
                </li>
              ))}
            </ol>
          </section>
        ) : null}

        <div className="mt-6 flex flex-wrap gap-2">
          {ALGORITHMS.filter((item) => item.key !== algorithm.key).map((item) => (
            <Link key={item.key} href={`/algorithms/${item.key}`} className="btn btn-ghost !px-3.5 !py-1.5 !text-xs">
              {item.title}
            </Link>
          ))}
        </div>
      </div>
    </AppShell>
  );
}
