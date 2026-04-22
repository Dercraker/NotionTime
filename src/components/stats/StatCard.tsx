import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";

interface StatCardProps {
  label: string;
  value: string;
  sub?: string;
  highlight?: "positive" | "negative" | "neutral";
  icon?: React.ReactNode;
}

export function StatCard({ label, value, sub, highlight = "neutral", icon }: StatCardProps) {
  return (
    <Card className="flex flex-col justify-between">
      <CardContent className="p-4 space-y-1">
        <div className="flex items-center justify-between">
          <p className="text-xs text-muted-foreground uppercase tracking-wide font-medium">
            {label}
          </p>
          {icon && (
            <span className="text-muted-foreground opacity-60">{icon}</span>
          )}
        </div>
        <p
          className={cn(
            "text-xl font-bold leading-tight",
            highlight === "positive" && "text-emerald-400",
            highlight === "negative" && "text-rose-400",
            highlight === "neutral" && "text-foreground"
          )}
        >
          {value}
        </p>
        {sub && <p className="text-xs text-muted-foreground">{sub}</p>}
      </CardContent>
    </Card>
  );
}
