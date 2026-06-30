import { useEffect, useMemo, useState } from "react";
import { Search, ArrowUpDown, Loader2 } from "lucide-react";
import { supabase, type Customer, type Transaction } from "../lib/supabase";
import { money2, dateFull } from "../lib/format";
import Badge from "../components/Badge";

type Row = Transaction & { customer: string };
type SortKey = "created_at" | "amount";

const FILTERS = ["all", "paid", "pending", "failed"] as const;

export default function Transactions() {
  const [rows, setRows] = useState<Row[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [q, setQ] = useState("");
  const [status, setStatus] = useState<(typeof FILTERS)[number]>("all");
  const [sort, setSort] = useState<{ key: SortKey; dir: "asc" | "desc" }>({ key: "created_at", dir: "desc" });

  useEffect(() => {
    (async () => {
      const [t, c] = await Promise.all([
        supabase.from("transactions").select("*"),
        supabase.from("customers").select("id,name"),
      ]);
      if (t.error || c.error) { setError(t.error?.message || c.error?.message || "Failed"); setLoading(false); return; }
      const names = new Map((c.data as Pick<Customer, "id" | "name">[]).map((x) => [x.id, x.name]));
      setRows((t.data as Transaction[]).map((x) => ({ ...x, customer: names.get(x.customer_id ?? "") ?? "—" })));
      setLoading(false);
    })();
  }, []);

  const view = useMemo(() => {
    const s = q.trim().toLowerCase();
    let out = rows.filter((r) =>
      (status === "all" || r.status === status) &&
      (!s || r.customer.toLowerCase().includes(s) || r.kind.includes(s)),
    );
    out = [...out].sort((a, b) => {
      const av = sort.key === "amount" ? Number(a.amount) : new Date(a.created_at).getTime();
      const bv = sort.key === "amount" ? Number(b.amount) : new Date(b.created_at).getTime();
      return sort.dir === "asc" ? av - bv : bv - av;
    });
    return out;
  }, [rows, q, status, sort]);

  const toggleSort = (key: SortKey) =>
    setSort((s) => (s.key === key ? { key, dir: s.dir === "asc" ? "desc" : "asc" } : { key, dir: "desc" }));

  const total = view.filter((r) => r.status === "paid").reduce((s, r) => s + Number(r.amount), 0);

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-faint" />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search customer or type…" className="input pl-9" />
        </div>
        <div className="flex gap-1 rounded-lg border border-line bg-panel p-1">
          {FILTERS.map((f) => (
            <button key={f} onClick={() => setStatus(f)}
              className={`rounded-md px-3 py-1.5 text-xs font-medium capitalize transition-colors ${
                status === f ? "bg-primary text-white" : "text-ink-dim hover:text-white"}`}>
              {f}
            </button>
          ))}
        </div>
      </div>

      <div className="panel overflow-hidden">
        {loading ? (
          <div className="flex h-48 items-center justify-center"><Loader2 className="h-6 w-6 animate-spin text-primary" /></div>
        ) : error ? (
          <div className="flex h-48 items-center justify-center text-danger">{error}</div>
        ) : view.length === 0 ? (
          <div className="flex h-48 items-center justify-center text-ink-dim">No transactions match your filters.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-line text-left text-xs uppercase tracking-wide text-ink-faint">
                  <th className="p-4 font-medium">Customer</th>
                  <th className="p-4 font-medium">Type</th>
                  <th className="p-4 font-medium">Status</th>
                  <th className="p-4 text-right font-medium">
                    <button onClick={() => toggleSort("amount")} className="ml-auto inline-flex items-center gap-1 hover:text-white">
                      Amount <ArrowUpDown className="h-3 w-3" />
                    </button>
                  </th>
                  <th className="p-4 font-medium">
                    <button onClick={() => toggleSort("created_at")} className="inline-flex items-center gap-1 hover:text-white">
                      Date <ArrowUpDown className="h-3 w-3" />
                    </button>
                  </th>
                </tr>
              </thead>
              <tbody>
                {view.map((r) => (
                  <tr key={r.id} className="border-b border-line/60 transition-colors last:border-0 hover:bg-panel2/50">
                    <td className="p-4 font-medium text-white">{r.customer}</td>
                    <td className="p-4"><Badge value={r.kind} /></td>
                    <td className="p-4"><Badge value={r.status} /></td>
                    <td className={`p-4 text-right tabular font-medium ${Number(r.amount) < 0 ? "text-danger" : "text-white"}`}>
                      {money2(Number(r.amount))}
                    </td>
                    <td className="p-4 text-ink-dim">{dateFull(r.created_at)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <div className="flex items-center justify-between text-xs text-ink-faint">
        <span>{view.length} transactions</span>
        <span>Paid total: <span className="tabular font-semibold text-positive">{money2(total)}</span></span>
      </div>
    </div>
  );
}
