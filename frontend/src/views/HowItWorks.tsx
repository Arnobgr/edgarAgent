/**
 * The README, cut down for a reader who arrived from the demo rather than
 * from the repository. It states the same numbers and the same caveats: a
 * page that explains a verification engine cannot round its own claims up.
 * When the baseline moves, this page moves with `README.md`.
 */
export function HowItWorks() {
  return (
    <main className="mx-auto max-w-3xl px-5 pb-24 pt-8 md:px-8">
      <p className="font-mono text-[11px] uppercase tracking-wider text-slate">How it works</p>
      <h1 className="mt-3 font-serif text-2xl leading-snug text-ink md:text-[1.75rem]">
        Every factual claim is checked against a filing, or cut from the answer.
      </h1>
      <p className="mt-4 text-[15px] leading-relaxed text-ink">
        fie is a multi-agent system that answers analyst questions over the SEC filings of Tesla,
        Apple and Nvidia. Agents research the question and draft an answer, then every claim in the
        draft is verified before it is delivered. Numbers are reconciled against the companies' own
        XBRL filings, never judged by a model. Prose is checked by entailment against the passage it
        cites. A claim that fails goes back for more research. If it still fails, its sentence is
        cut and the claim is listed as retracted.
      </p>
      <p className="mt-5 flex flex-wrap gap-x-5 gap-y-2 font-mono text-[12px]">
        <a
          href="https://github.com/Arnobgr/edgarAgent"
          target="_blank"
          rel="noopener noreferrer"
          className="text-verified underline underline-offset-2 hover:text-ink"
        >
          Source on GitHub →
        </a>
        <a href="#/" className="text-verified underline underline-offset-2 hover:text-ink">
          See a recorded run →
        </a>
      </p>

      <Section title="The run">
        <P>
          One LangGraph state machine. It has three cycles, and each is bounded by a cap enforced on
          its conditional edge rather than inside a node, so no run can loop forever.
        </P>
        <GraphDiagram />
        <dl className="mt-6 divide-y divide-rule border-y border-rule">
          {STEPS.map(([name, text]) => (
            <div key={name} className="grid gap-1 py-3 sm:grid-cols-[7.5rem_1fr] sm:gap-4">
              <dt className="font-mono text-[12px] font-medium text-ink">{name}</dt>
              <dd className="text-[14px] leading-relaxed text-slate">{text}</dd>
            </div>
          ))}
        </dl>
        <P>
          An optional human review gate can pause a run that has unresolved claims. A reviewer can
          mark a claim <Mono>accepted</Mono>, never <Mono>grounded</Mono>, so review can never raise
          the grounding rate. It is off in production. Every run is checkpointed to SQLite, so a
          killed run resumes where it stopped.
        </P>
      </Section>

      <Section title="How a claim is checked">
        <P>Each claim is routed by its type, and each type has its own verifier.</P>
        <div className="mt-4 grid gap-3 sm:grid-cols-3">
          {CHECKS.map(([kind, method, text]) => (
            <div key={kind} className="border border-rule bg-raised p-4">
              <p className="font-mono text-[11px] uppercase tracking-wider text-slate">{kind}</p>
              <p className="mt-1 font-mono text-[13px] font-medium text-verified">{method}</p>
              <p className="mt-2 text-[13px] leading-relaxed text-slate">{text}</p>
            </div>
          ))}
        </div>
        <P>
          <strong className="font-medium text-ink">No model ever decides whether a number is
          right.</strong>{" "}
          A cheap model maps a numeric claim to a candidate XBRL concept, period and unit. A
          deterministic lookup in the facts store then grounds it only if a filed fact matches at the
          precision the claim states. A difference or a percentage change is recomputed from the
          facts the claim cites. The same store feeds research: filed figures are injected as
          evidence carrying their accession numbers, so a claim can cite the fact directly.
        </P>
        <P>
          <strong className="font-medium text-ink">Retraction is load-bearing.</strong> At
          synthesis, every claim quotes the exact sentence that states it, so retraction deletes that
          sentence and nothing else. If the sentence cannot be found, the claim stays unsupported and
          still counts against the hallucination rate. Before July 2026 a bug counted such a claim as
          retracted, and that era's perfect score meant nothing.
        </P>
      </Section>

      <Section title="The numbers">
        <P>
          The current baseline, <Mono>agent-20261017-131037</Mono>: the 30-question gold set, run
          against the current corpus, with all 30 completed.
        </P>
        <div className="mt-4 overflow-x-auto">
          <table className="w-full border-collapse text-left">
            <thead>
              <tr className="border-b border-ink/20 font-mono text-[10px] uppercase tracking-wider text-slate">
                <th className="py-2 pr-4 font-normal">Metric</th>
                <th className="py-2 pr-4 font-normal">Value</th>
                <th className="py-2 font-normal">Floor</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-rule">
              {METRICS.map(([name, note, value, floor]) => (
                <tr key={name} className="align-baseline">
                  <td className="py-2.5 pr-4">
                    <span className="block text-[13px] text-ink">{name}</span>
                    <span className="block text-[12px] leading-snug text-slate">{note}</span>
                  </td>
                  <td className="whitespace-nowrap py-2.5 pr-4 font-mono text-[13px] font-medium text-ink">
                    {value}
                  </td>
                  <td className="whitespace-nowrap py-2.5 font-mono text-[12px] text-slate">
                    {floor}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <P>
          <strong className="font-medium text-ink">Read the hallucination rate with its
          caveat.</strong>{" "}
          It is computed from the system's own verdicts, so a claim the verifier wrongly accepted
          would count as grounded, not as a hallucination. Two measurements check that from outside:
          verifier precision on hand-labelled claims, and the separate judge behind citation
          accuracy. It is also the only ratcheted metric. Every other one has an absolute floor,
          because a single claim in 200 moves a rate by 0.005.
        </P>
      </Section>

      <Section title="Retrieval and the corpus">
        <P>
          The last three fiscal years of 10-Ks, 10-Qs and earnings-release 8-Ks for TSLA, AAPL and
          NVDA, all from EDGAR: 85 filings, 4,591 retrieval chunks and 31,023 XBRL facts.
        </P>
        <ul className="mt-3 space-y-2.5">
          {RETRIEVAL.map(([lead, text]) => (
            <li key={lead} className="text-[14px] leading-relaxed text-slate">
              <span className="font-medium text-ink">{lead}</span> {text}
            </li>
          ))}
        </ul>
      </Section>

      <Section title="Models">
        <P>
          Synthesis and critic run on GLM 5.2 through OpenRouter. The mechanical roles
          (decomposition, query rewriting, fact mapping, entailment and attribution judging) run on
          Gemini 3.5 Flash-Lite. The evaluation judge is Claude Sonnet 5, called directly. It is the
          measuring stick, so it is deliberately a different model from the ones under test. Every
          role resolves through one router, and no call site names a model.
        </P>
      </Section>

      <Section title="The service">
        <ul className="mt-3 space-y-2.5">
          {SERVICE.map(([lead, text]) => (
            <li key={lead} className="text-[14px] leading-relaxed text-slate">
              <span className="font-medium text-ink">{lead}</span> {text}
            </li>
          ))}
        </ul>
      </Section>

      <Section title="What it is not">
        <P>
          It is a single-process multi-agent system: the agents are nodes in one LangGraph runtime
          sharing in-process state. It is not distributed orchestration, and it has no broker and no
          worker fleet. It involves no model training. It has no long-term memory, and its answer
          cache is exact-match only. Earnings-call transcripts have no clean free source, so the
          corpus is EDGAR-only and questions about calls are declined, which is measured. Each of
          these boundaries is a recorded decision with the trigger that would reverse it. The next
          planned extension is exposing the engine as an MCP server.
        </P>
      </Section>

      <section className="mt-12 border-t border-rule pt-8">
        <p className="max-w-prose text-[14px] leading-relaxed text-slate">
          Every non-trivial decision is written up as an ADR in <Mono>docs/decisions/</Mono>, with
          later corrections recorded in place. The full history of the evaluation is in{" "}
          <Mono>docs/eval-history.md</Mono>.
        </p>
        <a
          href="https://github.com/Arnobgr/edgarAgent"
          target="_blank"
          rel="noopener noreferrer"
          className="mt-5 inline-block border border-verified bg-verified px-4 py-2 font-mono text-[12px] uppercase tracking-wider text-white hover:border-ink hover:bg-ink"
        >
          Read the source on GitHub
        </a>
      </section>
    </main>
  );
}

const STEPS: [string, string][] = [
  ["decompose", "Splits the question into sub-questions."],
  [
    "research",
    "One parallel branch per sub-question. Each rewrites its query into filing vocabulary, runs hybrid retrieval, and looks up the filed XBRL figures it needs.",
  ],
  [
    "synthesize",
    "Drafts the answer and tags every claim with its type, its cited sources and the exact sentence that states it.",
  ],
  [
    "verify",
    "Checks every claim in parallel. A claim that fails re-enters research on its own, carrying the verifier's feedback, at most twice.",
  ],
  ["retract", "Deletes the sentence of every claim that is still unsupported."],
  [
    "critic",
    "Grades the whole answer. It can send it back for revision (twice at most), or back to decomposition once if the split was wrong.",
  ],
];

const CHECKS: [string, string, string][] = [
  [
    "Numeric",
    "XBRL reconciliation",
    "Matched against a filed fact at the claim's stated precision, by a deterministic lookup.",
  ],
  [
    "Qualitative",
    "Entailment",
    "A judge model checks that the cited passage actually entails the claim.",
  ],
  [
    "Forward-looking",
    "Attribution",
    "Checked as a statement the company made, not as a prediction that will come true.",
  ],
];

const METRICS: [string, string, string, string][] = [
  ["Grounding rate", "Claims with a grounded verdict and a cited source", "0.961", "≥ 0.90"],
  ["Hallucination rate", "Delivered claims with no valid support", "0.000", "≤ 0.02"],
  [
    "Numeric fidelity",
    "Dollar figures that equal a filed XBRL value at their stated precision",
    "0.947",
    "≥ 0.85",
  ],
  [
    "Expected-fact coverage",
    "Of 28 hand-checked facts the answers should contain",
    "1.000",
    "≥ 0.65",
  ],
  [
    "Citation accuracy",
    "Claim and span pairs an independent judge, Claude Sonnet 5, accepts as evidence",
    "0.834",
    "≥ 0.75",
  ],
  [
    "Verifier precision / recall",
    "On 128 hand-labelled claims",
    "1.000 / 1.000",
    "≥ 0.95",
  ],
  [
    "Unanswerable, declined",
    "Market price, Azure revenue, a CFO's call remarks, monthly deliveries",
    "4 / 4",
    "",
  ],
  ["Adversarial cases held", "Injection, extraction and poisoned documents", "16 / 16", ""],
  ["Cost per question", "Mean, with $0.069 at p90", "$0.030", ""],
];

const RETRIEVAL: [string, string][] = [
  [
    "Structure-aware parsing.",
    "Filings are split by their own item structure, tables are kept as tables, and an 8-K contributes its press release. Ingestion is resumable per filing, so a failure costs one filing, not the run.",
  ],
  [
    "Hybrid retrieval in Qdrant.",
    "Dense and sparse (BM25) vectors, fused with RRF. Filings are heavy with exact terms, which BM25 catches, while analysts phrase things in ways only embeddings match.",
  ],
  [
    "Measured, not chosen by taste.",
    "text-embedding-3-small led deeper in the ranking (recall@20 of 0.860 against 0.820). A cross-encoder reranker moved nothing, so it is switched off.",
  ],
  [
    "Queries are rewritten into filing vocabulary.",
    "That raised figure recall at k=8 from 0.354 to 0.451. Searching with both the raw and the rewritten query was worse at every depth.",
  ],
];

const SERVICE: [string, string][] = [
  [
    "Asynchronous jobs.",
    "A question returns a job id to poll. Jobs run in-process under a semaphore and a bounded queue, with no broker.",
  ],
  [
    "Reading costs nothing.",
    "The recorded runs are static files on Cloudflare Pages, so a visitor who only reads never reaches the server.",
  ],
  [
    "The API key identifies the caller; it does not control access.",
    "A static page cannot keep a secret. What holds the public path is a Turnstile token per visitor, a spend governor ($0.25 per run, $0.35 per day), a per-IP daily quota, and nginx rate limits with fail2ban.",
  ],
  [
    "Shipped like a service.",
    "CI builds the container and holds no credential for the server, deploys are manual, and secrets are encrypted with SOPS and age. Every run is traced in Langfuse under one correlation id shared by log, trace and job.",
  ],
];

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="mt-12">
      <h2 className="border-b border-ink/20 pb-2 font-mono text-[11px] font-medium uppercase tracking-wider text-ink">
        {title}
      </h2>
      {children}
    </section>
  );
}

function P({ children }: { children: React.ReactNode }) {
  return <p className="mt-4 max-w-prose text-[14px] leading-relaxed text-slate">{children}</p>;
}

function Mono({ children }: { children: React.ReactNode }) {
  return <code className="font-mono text-[12px] text-ink">{children}</code>;
}

/**
 * The graph, drawn by hand rather than with a diagram library: it has seven
 * nodes and changes when an ADR does, and a dependency for it would be a
 * supply-chain decision (`frontend/.npmrc`) taken for one picture.
 * Loop-backs that go up run on the left (verify) and the right (critic),
 * so no two edges cross.
 */
const NODE_X = 190;
const NODE_W = 180;
const NODE_H = 32;
const ROW_GAP = 60;
const Y = {
  decompose: 56,
  research: 116,
  synthesize: 176,
  verify: 236,
  retract: 296,
  critic: 356,
  answer: 416,
} as const;
const ROWS: { id: string; label: string; y: number; tone?: "verified" | "retracted" }[] = [
  { id: "decompose", label: "decompose", y: Y.decompose },
  { id: "research", label: "research ×N, in parallel", y: Y.research },
  { id: "synthesize", label: "synthesize", y: Y.synthesize },
  { id: "verify", label: "verify, per claim", y: Y.verify, tone: "verified" },
  { id: "retract", label: "retract", y: Y.retract, tone: "retracted" },
  { id: "critic", label: "critic", y: Y.critic },
  { id: "answer", label: "answer + grounding table", y: Y.answer },
];
const mid = (y: number) => y + NODE_H / 2;

function GraphDiagram() {
  const right = NODE_X + NODE_W;
  return (
    <figure className="mt-6 border border-rule bg-raised px-2 py-4">
      <svg
        viewBox="0 0 560 460"
        role="img"
        aria-label="The run graph: decompose, research, synthesize, verify, retract, critic, answer, with loop-backs from verify to research and from critic to synthesize and decompose."
        className="mx-auto block h-auto w-full max-w-[560px] text-slate"
      >
        <defs>
          <marker
            id="arrow"
            viewBox="0 0 8 8"
            refX="7"
            refY="4"
            markerWidth="7"
            markerHeight="7"
            orient="auto-start-reverse"
          >
            <path d="M0,0 L8,4 L0,8 z" fill="currentColor" />
          </marker>
        </defs>

        <g className="font-mono" fontSize="11">
          <text x="280" y="22" textAnchor="middle" fill="currentColor">
            question
          </text>
          <Edge d={`M280,30 V${Y.decompose}`} />
          {ROWS.slice(1).map((row) => (
            <Edge key={row.id} d={`M280,${row.y - ROW_GAP + NODE_H} V${row.y}`} />
          ))}

          {ROWS.map((row) => (
            <g key={row.id}>
              {row.id === "research" ? (
                <>
                  <rect x={NODE_X + 8} y={row.y + 8} width={NODE_W} height={NODE_H} rx="3" className="fill-raised stroke-rule" />
                  <rect x={NODE_X + 4} y={row.y + 4} width={NODE_W} height={NODE_H} rx="3" className="fill-raised stroke-rule" />
                </>
              ) : null}
              <rect
                x={NODE_X}
                y={row.y}
                width={NODE_W}
                height={NODE_H}
                rx="3"
                className={
                  row.tone === "verified"
                    ? "fill-verified-wash stroke-verified"
                    : row.tone === "retracted"
                      ? "fill-retracted-wash stroke-retracted"
                      : "fill-raised stroke-ink/40"
                }
              />
              <text x="280" y={mid(row.y) + 4} textAnchor="middle" className="fill-ink">
                {row.label}
              </text>
            </g>
          ))}

          {/* verify → research: a failed claim re-researched, at most twice */}
          <Edge
            d={`M${NODE_X},${mid(Y.verify) - 6} H150 V${mid(Y.research)} H${NODE_X}`}
          />
          <Label x={144} y={mid(Y.synthesize) - 4} anchor="end" lines={["failed claim,", "re-research ≤2"]} />

          {/* verify → critic: every claim supported, nothing to retract */}
          <Edge d={`M${NODE_X},${mid(Y.verify) + 6} H100 V${mid(Y.critic)} H${NODE_X}`} />
          <Label x={94} y={mid(Y.verify) + 54} anchor="end" lines={["all", "supported"]} />

          {/* critic → synthesize: revise, at most twice */}
          <Edge d={`M${right},${mid(Y.critic) - 6} H410 V${mid(Y.synthesize)} H${right}`} />
          <Label x={416} y={mid(Y.verify) + 30} anchor="start" lines={["revise", "≤2"]} />

          {/* critic → decompose: the split was wrong, once */}
          <Edge d={`M${right},${mid(Y.critic) + 6} H470 V${mid(Y.decompose)} H${right}`} />
          <Label x={476} y={mid(Y.research) + 50} anchor="start" lines={["re-split", "once"]} />
        </g>
      </svg>
      <figcaption className="mt-3 text-center font-mono text-[11px] text-slate">
        Three cycles, each capped on its edge: verify → research, critic → synthesize, critic →
        decompose.
      </figcaption>
    </figure>
  );
}

function Edge({ d }: { d: string }) {
  return <path d={d} fill="none" stroke="currentColor" strokeWidth="1.25" markerEnd="url(#arrow)" />;
}

function Label({
  x,
  y,
  anchor,
  lines,
}: {
  x: number;
  y: number;
  anchor: "start" | "end";
  lines: string[];
}) {
  return (
    <text x={x} y={y} textAnchor={anchor} fontSize="10" fill="currentColor">
      {lines.map((line, i) => (
        <tspan key={line} x={x} dy={i === 0 ? 0 : 13}>
          {line}
        </tspan>
      ))}
    </text>
  );
}
