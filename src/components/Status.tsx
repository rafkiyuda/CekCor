import { CheckCircle2, CircleHelp, Wrench, Camera, MinusCircle } from "lucide-react";
import type { Overall, Status } from "@/lib/rules";
import { OVERALL_LABEL, STATUS_LABEL } from "@/lib/rules";

export const STATUS_STYLE: Record<
  Status | Overall,
  { pill: string; panel: string; icon: typeof CheckCircle2; dot: string }
> = {
  MEMENUHI: {
    pill: "bg-ok-50 text-ok ring-ok-100",
    panel: "bg-ok-50 border-ok-100 text-ok",
    icon: CheckCircle2,
    dot: "bg-ok",
  },
  CEK_AHLI: {
    pill: "bg-warn-50 text-warn ring-warn-100",
    panel: "bg-warn-50 border-warn-100 text-warn",
    icon: CircleHelp,
    dot: "bg-warn",
  },
  PERBAIKAN: {
    pill: "bg-bad-50 text-bad ring-bad-100",
    panel: "bg-bad-50 border-bad-100 text-bad",
    icon: Wrench,
    dot: "bg-bad",
  },
  TIDAK_DINILAI: {
    pill: "bg-concrete-100 text-concrete-600 ring-concrete-200",
    panel: "bg-concrete-50 border-concrete-200 text-concrete-600",
    icon: MinusCircle,
    dot: "bg-concrete-400",
  },
  FOTO_ULANG: {
    pill: "bg-concrete-100 text-ink-2 ring-concrete-200",
    panel: "bg-concrete-50 border-concrete-200 text-ink-2",
    icon: Camera,
    dot: "bg-ink-3",
  },
};

export function StatusPill({ status, size = "sm" }: { status: Status; size?: "sm" | "md" }) {
  const s = STATUS_STYLE[status];
  const Icon = s.icon;
  return (
    <span
      className={`inline-flex shrink-0 items-center gap-1.5 rounded-full font-semibold ring-1 ring-inset ${s.pill} ${
        size === "sm" ? "px-2.5 py-1 text-xs" : "px-3 py-1.5 text-sm"
      }`}
    >
      <Icon className={size === "sm" ? "size-3.5" : "size-4"} aria-hidden="true" />
      {STATUS_LABEL[status]}
    </span>
  );
}

export function OverallLabel({ overall }: { overall: Overall }) {
  return <>{OVERALL_LABEL[overall]}</>;
}
