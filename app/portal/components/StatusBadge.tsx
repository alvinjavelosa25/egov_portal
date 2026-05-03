type BadgeVariant =
  | "valid"
  | "invalid"
  | "unverifiable"
  | "complete"
  | "pending"
  | "failed"
  | "not_started"
  | "active"
  | "revoked"
  | "queued"
  | "processing"
  | "completed";

const variants: Record<BadgeVariant, string> = {
  valid: "bg-green-50 text-green-700 border-green-200",
  complete: "bg-green-50 text-green-700 border-green-200",
  completed: "bg-green-50 text-green-700 border-green-200",
  active: "bg-green-50 text-green-700 border-green-200",
  invalid: "bg-red-50 text-red-700 border-red-200",
  failed: "bg-red-50 text-red-700 border-red-200",
  revoked: "bg-red-50 text-red-700 border-red-200",
  unverifiable: "bg-yellow-50 text-yellow-700 border-yellow-200",
  pending: "bg-blue-50 text-blue-700 border-blue-200",
  processing: "bg-blue-50 text-blue-700 border-blue-200",
  queued: "bg-slate-100 text-slate-600 border-slate-200",
  not_started: "bg-slate-100 text-slate-500 border-slate-200",
};

const labels: Record<BadgeVariant, string> = {
  valid: "Valid",
  invalid: "Invalid",
  unverifiable: "Unverifiable",
  complete: "Complete",
  completed: "Completed",
  pending: "Pending",
  failed: "Failed",
  not_started: "Not Started",
  active: "Active",
  revoked: "Revoked",
  queued: "Queued",
  processing: "Processing",
};

interface StatusBadgeProps {
  status: BadgeVariant;
  className?: string;
}

export default function StatusBadge({ status, className = "" }: StatusBadgeProps) {
  const style = variants[status] ?? "bg-slate-100 text-slate-600 border-slate-200";
  const label = labels[status] ?? status;
  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${style} ${className}`}
    >
      {label}
    </span>
  );
}
