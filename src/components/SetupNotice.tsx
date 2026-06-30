import { Database, ArrowRight } from "lucide-react";

/** Shown when the Supabase env vars are missing — guides first-time setup. */
export default function SetupNotice() {
  return (
    <div className="flex min-h-screen items-center justify-center px-5">
      <div className="panel max-w-lg p-8 text-center">
        <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-primary/15 text-primary">
          <Database className="h-7 w-7" />
        </span>
        <h1 className="mt-5 text-2xl">Connect your Supabase backend</h1>
        <p className="mt-3 text-sm leading-relaxed text-ink-dim">
          PulseBoard needs a database to run. Create a free Supabase project, run{" "}
          <code className="rounded bg-panel2 px-1.5 py-0.5 font-mono text-xs text-accent">supabase/schema.sql</code>,
          then set these environment variables:
        </p>
        <div className="mt-5 space-y-2 text-left">
          <code className="block rounded-lg border border-line bg-panel2 px-3 py-2 font-mono text-xs text-ink">
            VITE_SUPABASE_URL=…
          </code>
          <code className="block rounded-lg border border-line bg-panel2 px-3 py-2 font-mono text-xs text-ink">
            VITE_SUPABASE_ANON_KEY=…
          </code>
        </div>
        <a
          href="https://supabase.com/dashboard"
          target="_blank"
          rel="noopener noreferrer"
          className="btn-primary mt-6 w-full"
        >
          Open Supabase <ArrowRight className="h-4 w-4" />
        </a>
      </div>
    </div>
  );
}
