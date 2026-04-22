import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Calendar, RefreshCw } from "lucide-react";
import type { DateRange } from "@/types";

const PRESETS = [
  {
    label: "2 sem.",
    getValue: () => {
      const end = new Date();
      const start = new Date();
      start.setDate(start.getDate() - 14);
      return { start, end };
    },
  },
  {
    label: "Ce mois",
    getValue: () => {
      const now = new Date();
      const start = new Date(now.getFullYear(), now.getMonth(), 1);
      return { start, end: new Date() };
    },
  },
  {
    label: "Mois préc.",
    getValue: () => {
      const now = new Date();
      const start = new Date(now.getFullYear(), now.getMonth() - 1, 1);
      const end = new Date(now.getFullYear(), now.getMonth(), 0);
      return { start, end };
    },
  },
  {
    label: "3 mois",
    getValue: () => {
      const end = new Date();
      const start = new Date();
      start.setMonth(start.getMonth() - 3);
      return { start, end };
    },
  },
  {
    label: "6 mois",
    getValue: () => {
      const end = new Date();
      const start = new Date();
      start.setMonth(start.getMonth() - 6);
      return { start, end };
    },
  },
  {
    label: "Cette année",
    getValue: () => {
      const now = new Date();
      const start = new Date(now.getFullYear(), 0, 1);
      return { start, end: new Date() };
    },
  },
] as const;

function toInputValue(date: Date): string {
  return date.toISOString().slice(0, 10);
}

function fromInputValue(value: string): Date | null {
  if (!value) return null;
  const d = new Date(value + "T12:00:00");
  return isNaN(d.getTime()) ? null : d;
}

interface PeriodSelectorProps {
  onLoad: (range: DateRange) => void;
  loading: boolean;
}

export function PeriodSelector({ onLoad, loading }: PeriodSelectorProps) {
  const defaultStart = new Date();
  defaultStart.setDate(defaultStart.getDate() - 14);

  const [startStr, setStartStr] = useState(toInputValue(defaultStart));
  const [endStr, setEndStr] = useState(toInputValue(new Date()));
  const [activePreset, setActivePreset] = useState<string | null>("2 sem.");

  const applyPreset = (preset: (typeof PRESETS)[number]) => {
    const { start, end } = preset.getValue();
    setStartStr(toInputValue(start));
    setEndStr(toInputValue(end));
    setActivePreset(preset.label);
  };

  const handleLoad = () => {
    const start = fromInputValue(startStr);
    const end = fromInputValue(endStr);
    if (!start || !end) return;
    if (start > end) return;
    onLoad({ start, end });
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-base">
          <Calendar className="h-4 w-4" />
          Période d'analyse
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex flex-wrap gap-2">
          {PRESETS.map((preset) => (
            <Button
              key={preset.label}
              variant={activePreset === preset.label ? "default" : "outline"}
              size="sm"
              onClick={() => applyPreset(preset)}
            >
              {preset.label}
            </Button>
          ))}
        </div>

        <div className="flex flex-wrap items-end gap-3">
          <div className="space-y-1 flex-1 min-w-[140px]">
            <label className="text-xs text-muted-foreground">Du</label>
            <Input
              type="date"
              value={startStr}
              onChange={(e) => {
                setStartStr(e.target.value);
                setActivePreset(null);
              }}
            />
          </div>
          <div className="space-y-1 flex-1 min-w-[140px]">
            <label className="text-xs text-muted-foreground">Au</label>
            <Input
              type="date"
              value={endStr}
              onChange={(e) => {
                setEndStr(e.target.value);
                setActivePreset(null);
              }}
            />
          </div>
          <Button onClick={handleLoad} disabled={loading} className="gap-2 h-9">
            <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} />
            {loading ? "Chargement..." : "Charger les TQ"}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
