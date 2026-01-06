import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";

interface StatusBadgeProps {
  status: string;
  className?: string;
}

export function StatusBadge({ status, className }: StatusBadgeProps) {
  const variant = (() => {
    switch (status.toLowerCase()) {
      case "draft": return "status-draft";
      case "review": return "status-review";
      case "approved": return "status-approved";
      case "obsolete": return "status-obsolete";
      default: return "bg-slate-100 text-slate-800";
    }
  })();

  return (
    <Badge 
      variant="outline" 
      className={cn(
        "uppercase font-mono text-[10px] tracking-wider px-2 py-0.5 border font-semibold shadow-sm",
        variant,
        className
      )}
    >
      {status}
    </Badge>
  );
}
