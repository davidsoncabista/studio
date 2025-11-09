import { cn } from "@/lib/utils";

interface MapGridProps {
  visible: boolean;
}

export function MapGrid({ visible }: MapGridProps) {
  if (!visible) return null;

  return (
    <div
      className={cn(
        "absolute inset-0 z-0 transition-opacity",
        "bg-[linear-gradient(to_right,hsl(var(--border)_/_0.4)_1px,transparent_1px),linear-gradient(to_bottom,hsl(var(--border)_/_0.4)_1px,transparent_1px)]",
        "bg-[size:3rem_3rem]"
      )}
      style={{ backgroundPosition: "-1px -1px" }}
    />
  );
}
