import { createClient } from "@supabase/supabase-js";

const url = import.meta.env.VITE_SUPABASE_URL;
const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

/** True only when both env vars are present — lets the UI show a friendly setup hint. */
export const isSupabaseConfigured = Boolean(url && anonKey);

// Falls back to harmless placeholders so the app still builds/renders the setup screen.
export const supabase = createClient(
  url || "https://placeholder.supabase.co",
  anonKey || "placeholder-anon-key",
);

export type Customer = {
  id: string;
  name: string;
  email: string;
  company: string | null;
  plan: "starter" | "growth" | "scale";
  mrr: number;
  status: "active" | "trial" | "churned";
  created_at: string;
};

export type Transaction = {
  id: string;
  customer_id: string | null;
  amount: number;
  kind: "subscription" | "one_time" | "refund";
  status: "paid" | "pending" | "failed";
  created_at: string;
};

export type MetricDay = {
  day: string;
  revenue: number;
  signups: number;
  active_users: number;
};
