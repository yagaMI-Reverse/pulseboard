const styles: Record<string, string> = {
  active: "bg-positive/15 text-positive",
  trial: "bg-warn/15 text-warn",
  churned: "bg-danger/15 text-danger",
  paid: "bg-positive/15 text-positive",
  pending: "bg-warn/15 text-warn",
  failed: "bg-danger/15 text-danger",
  scale: "bg-primary/15 text-primary",
  growth: "bg-accent/15 text-accent",
  starter: "bg-ink-faint/15 text-ink-dim",
  subscription: "bg-primary/15 text-primary",
  one_time: "bg-accent/15 text-accent",
  refund: "bg-danger/15 text-danger",
};

const labels: Record<string, string> = { one_time: "one-time" };

export default function Badge({ value }: { value: string }) {
  return (
    <span className={`badge ${styles[value] ?? "bg-ink-faint/15 text-ink-dim"}`}>
      <span className="h-1.5 w-1.5 rounded-full bg-current opacity-70" />
      {labels[value] ?? value}
    </span>
  );
}
