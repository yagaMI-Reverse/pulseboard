import { useEffect, useMemo, useState, type FormEvent } from "react";
import { Plus, Search, Pencil, Trash2, Loader2, X } from "lucide-react";
import { supabase, type Customer } from "../lib/supabase";
import { money, dateFull } from "../lib/format";
import Badge from "../components/Badge";

type Draft = Omit<Customer, "id" | "created_at"> & { id?: string };

const EMPTY: Draft = { name: "", email: "", company: "", plan: "starter", mrr: 49, status: "trial" };

export default function Customers() {
  const [rows, setRows] = useState<Customer[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [q, setQ] = useState("");
  const [editing, setEditing] = useState<Draft | null>(null);
  const [deleting, setDeleting] = useState<Customer | null>(null);

  const load = async () => {
    setLoading(true);
    const { data, error } = await supabase.from("customers").select("*").order("created_at", { ascending: false });
    if (error) setError(error.message);
    else setRows(data as Customer[]);
    setLoading(false);
  };
  useEffect(() => { load(); }, []);

  const filtered = useMemo(() => {
    const s = q.trim().toLowerCase();
    if (!s) return rows;
    return rows.filter((r) =>
      r.name.toLowerCase().includes(s) || r.email.toLowerCase().includes(s) || (r.company ?? "").toLowerCase().includes(s),
    );
  }, [rows, q]);

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-faint" />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search name, email, company…" className="input pl-9" />
        </div>
        <button onClick={() => setEditing(EMPTY)} className="btn-primary shrink-0">
          <Plus className="h-4 w-4" /> Add customer
        </button>
      </div>

      <div className="panel overflow-hidden">
        {loading ? (
          <div className="flex h-48 items-center justify-center"><Loader2 className="h-6 w-6 animate-spin text-primary" /></div>
        ) : error ? (
          <div className="flex h-48 items-center justify-center text-danger">{error}</div>
        ) : filtered.length === 0 ? (
          <div className="flex h-48 flex-col items-center justify-center gap-2 text-ink-dim">
            <p>No customers found.</p>
            <button onClick={() => setEditing(EMPTY)} className="btn-ghost"><Plus className="h-4 w-4" /> Add the first one</button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-line text-left text-xs uppercase tracking-wide text-ink-faint">
                  <th className="p-4 font-medium">Customer</th>
                  <th className="p-4 font-medium">Plan</th>
                  <th className="p-4 text-right font-medium">MRR</th>
                  <th className="p-4 font-medium">Status</th>
                  <th className="p-4 font-medium">Joined</th>
                  <th className="p-4 text-right font-medium">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((c) => (
                  <tr key={c.id} className="border-b border-line/60 transition-colors last:border-0 hover:bg-panel2/50">
                    <td className="p-4">
                      <div className="font-medium text-white">{c.name}</div>
                      <div className="text-xs text-ink-faint">{c.email}{c.company ? ` · ${c.company}` : ""}</div>
                    </td>
                    <td className="p-4"><Badge value={c.plan} /></td>
                    <td className="p-4 text-right tabular text-white">{money(Number(c.mrr))}</td>
                    <td className="p-4"><Badge value={c.status} /></td>
                    <td className="p-4 text-ink-dim">{dateFull(c.created_at)}</td>
                    <td className="p-4">
                      <div className="flex justify-end gap-1">
                        <button onClick={() => setEditing({ ...c })} aria-label={`Edit ${c.name}`}
                          className="rounded-lg p-2 text-ink-dim hover:bg-panel2 hover:text-white">
                          <Pencil className="h-4 w-4" />
                        </button>
                        <button onClick={() => setDeleting(c)} aria-label={`Delete ${c.name}`}
                          className="rounded-lg p-2 text-ink-dim hover:bg-danger/10 hover:text-danger">
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
      <p className="text-xs text-ink-faint">{filtered.length} of {rows.length} customers</p>

      {editing && <CustomerModal draft={editing} onClose={() => setEditing(null)} onSaved={() => { setEditing(null); load(); }} />}
      {deleting && <DeleteModal customer={deleting} onClose={() => setDeleting(null)} onDeleted={() => { setDeleting(null); load(); }} />}
    </div>
  );
}

function CustomerModal({ draft, onClose, onSaved }: { draft: Draft; onClose: () => void; onSaved: () => void }) {
  const [form, setForm] = useState<Draft>(draft);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const isEdit = Boolean(form.id);

  const save = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true); setErr(null);
    const payload = {
      name: form.name.trim(), email: form.email.trim(), company: form.company?.trim() || null,
      plan: form.plan, mrr: Number(form.mrr), status: form.status,
    };
    const res = isEdit
      ? await supabase.from("customers").update(payload).eq("id", form.id!)
      : await supabase.from("customers").insert(payload);
    if (res.error) { setErr(res.error.message); setBusy(false); return; }
    onSaved();
  };

  return (
    <Overlay onClose={onClose}>
      <form onSubmit={save} className="panel w-full max-w-md p-6">
        <div className="mb-5 flex items-center justify-between">
          <h2 className="text-lg">{isEdit ? "Edit customer" : "New customer"}</h2>
          <button type="button" onClick={onClose} className="text-ink-dim hover:text-white"><X className="h-5 w-5" /></button>
        </div>
        <div className="space-y-3.5">
          <Field label="Name"><input required className="input" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></Field>
          <Field label="Email"><input required type="email" className="input" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} /></Field>
          <Field label="Company"><input className="input" value={form.company ?? ""} onChange={(e) => setForm({ ...form, company: e.target.value })} /></Field>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Plan">
              <select className="input" value={form.plan} onChange={(e) => setForm({ ...form, plan: e.target.value as Draft["plan"] })}>
                <option value="starter">Starter</option><option value="growth">Growth</option><option value="scale">Scale</option>
              </select>
            </Field>
            <Field label="Status">
              <select className="input" value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value as Draft["status"] })}>
                <option value="trial">Trial</option><option value="active">Active</option><option value="churned">Churned</option>
              </select>
            </Field>
          </div>
          <Field label="MRR (USD)"><input type="number" min={0} step={1} className="input tabular" value={form.mrr} onChange={(e) => setForm({ ...form, mrr: Number(e.target.value) })} /></Field>
          {err && <p role="alert" className="rounded-lg border border-danger/30 bg-danger/10 px-3 py-2 text-sm text-danger">{err}</p>}
        </div>
        <div className="mt-6 flex justify-end gap-2">
          <button type="button" onClick={onClose} className="btn-ghost">Cancel</button>
          <button type="submit" disabled={busy} className="btn-primary">
            {busy && <Loader2 className="h-4 w-4 animate-spin" />} {isEdit ? "Save changes" : "Create"}
          </button>
        </div>
      </form>
    </Overlay>
  );
}

function DeleteModal({ customer, onClose, onDeleted }: { customer: Customer; onClose: () => void; onDeleted: () => void }) {
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const del = async () => {
    setBusy(true); setErr(null);
    const { error } = await supabase.from("customers").delete().eq("id", customer.id);
    if (error) { setErr(error.message); setBusy(false); return; }
    onDeleted();
  };
  return (
    <Overlay onClose={onClose}>
      <div className="panel w-full max-w-sm p-6">
        <h2 className="text-lg">Delete customer?</h2>
        <p className="mt-2 text-sm text-ink-dim">
          <span className="font-medium text-white">{customer.name}</span> and their transactions will be permanently removed. This cannot be undone.
        </p>
        {err && <p role="alert" className="mt-3 rounded-lg border border-danger/30 bg-danger/10 px-3 py-2 text-sm text-danger">{err}</p>}
        <div className="mt-6 flex justify-end gap-2">
          <button onClick={onClose} className="btn-ghost">Cancel</button>
          <button onClick={del} disabled={busy} className="btn-danger">
            {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Trash2 className="h-4 w-4" />} Delete
          </button>
        </div>
      </div>
    </Overlay>
  );
}

function Overlay({ children, onClose }: { children: React.ReactNode; onClose: () => void }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />
      <div className="relative w-full max-w-md">{children}</div>
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return <label className="block"><span className="label">{label}</span>{children}</label>;
}
