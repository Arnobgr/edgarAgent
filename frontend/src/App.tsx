import { useRoute } from "./lib/route";
import { Ask } from "./views/Ask";
import { HowItWorks } from "./views/HowItWorks";
import { Landing } from "./views/Landing";
import { RunStatus } from "./views/RunStatus";

export function App() {
  const route = useRoute();
  return (
    <div className="min-h-full bg-paper">
      <Masthead current={route.name} />
      {route.name === "ask" ? <Ask /> : null}
      {route.name === "how" ? <HowItWorks /> : null}
      {route.name === "run" ? <RunStatus jobId={route.jobId} /> : null}
      {route.name === "landing" ? <Landing runId={route.runId} /> : null}
      <Footer />
    </div>
  );
}

function Masthead({ current }: { current: string }) {
  return (
    <header className="sticky top-0 z-40 border-b border-rule bg-paper/90 backdrop-blur">
      <div className="mx-auto flex max-w-3xl items-baseline gap-4 px-5 py-3 md:px-8">
        <a
          href="#/"
          className="font-mono text-[13px] font-medium tracking-tight text-ink hover:text-verified"
        >
          fie
        </a>
        <p className="hidden font-mono text-[11px] uppercase tracking-wider text-slate sm:block">
          every claim, checked against the filing
        </p>
        <nav className="ml-auto flex gap-4 font-mono text-[11px] uppercase tracking-wider">
          <a
            href="#/"
            className={current === "landing" ? "text-ink" : "text-slate hover:text-ink"}
          >
            Runs
          </a>
          <a href="#/ask" className={current === "ask" ? "text-ink" : "text-slate hover:text-ink"}>
            Ask
          </a>
          <a
            href="#/how-it-works"
            className={current === "how" ? "text-ink" : "text-slate hover:text-ink"}
          >
            How it works
          </a>
        </nav>
      </div>
    </header>
  );
}

/**
 * The only external links in the SPA, and they are string literals on
 * purpose: `output-safety.test.tsx` scans for them and allows exactly these,
 * so no URL that arrived in a payload can ever become an `href`.
 */
function Footer() {
  const link = "text-slate underline decoration-rule underline-offset-2 hover:text-ink";
  return (
    <footer className="border-t border-rule">
      <div className="mx-auto max-w-3xl px-5 py-6 font-mono text-[11px] leading-relaxed text-slate md:px-8">
        <p>
          Answers are drawn only from SEC filings for Tesla, Apple and Nvidia held in this corpus.
          Nothing here is investment advice.
        </p>
        <p className="mt-3 flex flex-wrap gap-x-4 gap-y-1">
          <a
            href="https://github.com/Arnobgr/edgarAgent"
            target="_blank"
            rel="noopener noreferrer"
            className={link}
          >
            Source on GitHub
          </a>
          <a href="https://arno.sh" target="_blank" rel="noopener noreferrer" className={link}>
            arno.sh
          </a>
          <a
            href="https://www.linkedin.com/in/arno-beauger/"
            target="_blank"
            rel="noopener noreferrer"
            className={link}
          >
            LinkedIn
          </a>
        </p>
      </div>
    </footer>
  );
}
