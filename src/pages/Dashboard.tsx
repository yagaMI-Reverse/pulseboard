import { useEffect, useState } from "react";
import {
  Area, AreaChart, Bar, BarChart, Cell, Pie, PieChart,
  ResponsiveContainer, Tooltip, XAxis, YAxis,
} from "recharts";
import { TrendingUp, TrendingDown, Users, DollarSign, CreditCard, Loader2 } from "lucide-react";
import { supabase, type Customer, type MetricDay, type Transaction } from "../lib/supabase";
import { money, compact, dateShort } from "../lib/format";

const PLAN_COLORS = ["#6366F1", "#22D3EE", "#94A3B8"];

export default function Dashboard() {
  const [metrics, setMetrics] = useState<MetricDay[]>([]);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [txns, setTxns] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    (async () => {
      const [m, c, t] = await Promise.all([
        supabase.from("metrics_daily").select("*").order("day"),
        supabase.from("customers").select("*"),
        supabase.from("transactions").select("*").order("created_at", { ascending: false }),
      ]);
      if (m.error || c.error || t.error) {
        setError(m.error?.message || c.error?.message || t.error?.message || "Failed to load");
      } else {
        setMetrics(m.data as MetricDay[]);
        setCustomers(c.data as Customer[]);
        setTxns(t.data as Transaction[]);
      }
      setLoading(false);
    })();
  }, []);

  if (loading) return <Center><Loader2 className="h-6 w-6 animate-spin text-primary" /></Center>;
  if (error) return <Center><p className="text-danger">{error}</p></Center>;

  const active = customers.filter((c) => c.status === "active");
  const mrr = active.reduce((s, c) => s + Number(c.mrr), 0);
  const revenue30 = txns.filter((t) => t.status === "paid").reduce((s, t) => s + Number(t.amount), 0);
  const churnRate = customers.length ? (customers.filter((c) => c.status === "churned").length / customers.length) * 100 : 0;

  const planData = (["starter", "growth", "scale"] as const).map((p) => ({
    name: p, value: customers.filter((c) => c.plan === p).length,
  }));

  const chartData = metrics.map((m) => ({
    day: dateShort(m.day), revenue: Number(m.revenue), signups: m.signups,
  }));

  const kpis = [
    { label: "Monthly Recurring Revenue", value: money(mrr), delta: "+12.4%", up: true, icon: DollarSign },
    { label: "Active customers", value: active.length.toString(), delta: "+5", up: true, icon: Users },
    { label: "Revenue (30d, paid)", value: money(revenue30), delta: "+18.1%", up: true, icon: CreditCard },
    { label: "Churn rate", value: `${churnRate.toFixed(1)}%`, delta: "-0.8pp", up: false, icon: TrendingDown },
  ];

  return (
    <div className="space-y-6">
      {/* KPI cards */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {kpis.map((k, i) => (
          <div key={k.label} className="panel animate-fade-up p-5" style={{ animationDelay: `${i * 60}ms` }}>
            <div className="flex items-center justify-between">
              <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary/15 text-primary">
                <k.icon className="h-4.5 w-4.5" />
              </span>
              <span className={`badge ${k.up ? "bg-positive/15 text-positive" : "bg-danger/15 text-danger"}`}>
                {k.up ? <TrendingUp className="h-3 w-3" /> : <TrendingDown className="h-3 w-3" />}
                {k.delta}
              </span>
            </div>
            <div className="mt-4 font-display text-2xl font-bold tabular text-white">{k.value}</div>
            <div className="mt-1 text-xs text-ink-dim">{k.label}</div>
          </div>
        ))}
      </div>

      {/* Revenue area + plan donut */}
      <div className="grid gap-4 lg:grid-cols-3">
        <div className="panel p-5 lg:col-span-2">
          <h3 className="text-sm font-semibold text-white">Revenue · last 30 days</h3>
          <div className="mt-4 h-64">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData} margin={{ left: -18, right: 8, top: 8 }}>
                <defs>
                  <linearGradient id="rev" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#6366F1" stopOpacity={0.5} />
                    <stop offset="100%" stopColor="#6366F1" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <XAxis dataKey="day" tick={{ fill: "#64748B", fontSize: 11 }} tickLine={false} axisLine={false} interval={4} />
                <YAxis tick={{ fill: "#64748B", fontSize: 11 }} tickLine={false} axisLine={false} tickFormatter={(v) => compact(v as number)} />
                <Tooltip content={<ChartTip prefix="$" />} />
                <Area type="monotone" dataKey="revenue" stroke="#818CF8" strokeWidth={2} fill="url(#rev)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="panel p-5">
          <h3 className="text-sm font-semibold text-white">Customers by plan</h3>
          <div className="mt-4 h-48">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={planData} dataKey="value" nameKey="name" innerRadius={48} outerRadius={72} paddingAngle={3} stroke="none">
                  {planData.map((_, i) => <Cell key={i} fill={PLAN_COLORS[i]} />)}
                </Pie>
                <Tooltip content={<ChartTip />} />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="mt-3 space-y-1.5">
            {planData.map((p, i) => (
              <div key={p.name} className="flex items-center justify-between text-xs">
                <span className="flex items-center gap-2 capitalize text-ink-dim">
                  <span className="h-2.5 w-2.5 rounded-sm" style={{ background: PLAN_COLORS[i] }} /> {p.name}
                </span>
                <span className="tabular text-white">{p.value}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Signups bar */}
      <div className="panel p-5">
        <h3 className="text-sm font-semibold text-white">Daily signups</h3>
        <div className="mt-4 h-52">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData} margin={{ left: -22, right: 8, top: 8 }}>
              <XAxis dataKey="day" tick={{ fill: "#64748B", fontSize: 11 }} tickLine={false} axisLine={false} interval={4} />
              <YAxis tick={{ fill: "#64748B", fontSize: 11 }} tickLine={false} axisLine={false} />
              <Tooltip content={<ChartTip />} cursor={{ fill: "rgba(255,255,255,0.04)" }} />
              <Bar dataKey="signups" fill="#22D3EE" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}

function Center({ children }: { children: React.ReactNode }) {
  return <div className="flex min-h-[60vh] items-center justify-center">{children}</div>;
}

function ChartTip({ active, payload, label, prefix = "" }: any) {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-lg border border-line bg-panel2 px-3 py-2 text-xs shadow-xl">
      {label && <div className="mb-1 text-ink-dim">{label}</div>}
      <div className="font-semibold text-white capitalize">
        {payload[0].name}: {prefix}{Number(payload[0].value).toLocaleString()}
      </div>
    </div>
  );
}
