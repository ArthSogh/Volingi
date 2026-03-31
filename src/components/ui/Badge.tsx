import type { CEFRLevel } from "@/types";

const CEFR_COLORS: Record<CEFRLevel, string> = {
  A1: "bg-gray-100 text-gray-700",
  A2: "bg-blue-100 text-blue-700",
  B1: "bg-green-100 text-green-700",
  B2: "bg-yellow-100 text-yellow-700",
  C1: "bg-orange-100 text-orange-700",
  C2: "bg-purple-100 text-purple-700",
};

export function CEFRBadge({ level }: { level: CEFRLevel }) {
  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${CEFR_COLORS[level]}`}>
      {level}
    </span>
  );
}

type BadgeVariant = "default" | "success" | "warning" | "danger" | "info";

const VARIANT_STYLES: Record<BadgeVariant, string> = {
  default: "bg-gray-100 text-gray-700",
  success: "bg-green-100 text-green-700",
  warning: "bg-yellow-100 text-yellow-700",
  danger: "bg-red-100 text-red-700",
  info: "bg-blue-100 text-blue-700",
};

export function Badge({
  children,
  variant = "default",
}: {
  children: React.ReactNode;
  variant?: BadgeVariant;
}) {
  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${VARIANT_STYLES[variant]}`}>
      {children}
    </span>
  );
}
