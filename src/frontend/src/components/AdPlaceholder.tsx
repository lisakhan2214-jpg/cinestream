import type { AdZone } from "../types";

interface AdPlaceholderProps extends AdZone {}

const zoneDefaults: Record<
  AdZone["zone"],
  { w: string | number; h: string | number; label: string }
> = {
  "top-banner": { w: "100%", h: 90, label: "Top Banner Ad (728×90)" },
  sidebar: { w: 300, h: 250, label: "Sidebar Ad (300×250)" },
  "in-feed": { w: "100%", h: 120, label: "In-Feed Ad (728×120)" },
  social: { w: 300, h: 100, label: "Social Ad (300×100)" },
  footer: { w: "100%", h: 90, label: "Footer Ad (728×90)" },
};

export function AdPlaceholder({
  zone,
  width,
  height,
  className = "",
}: AdPlaceholderProps) {
  const defaults = zoneDefaults[zone];
  const w = width ?? defaults.w;
  const h = height ?? defaults.h;

  return (
    <div
      className={`flex items-center justify-center border border-dashed border-border bg-muted/30 rounded-md overflow-hidden ${className}`}
      style={{
        width: w,
        height: h,
        minHeight: typeof h === "number" ? h : undefined,
      }}
      data-ad-zone={zone}
      aria-label={`Ad placement: ${zone}`}
    >
      {/* INSERT AD CODE HERE — zone: {zone} */}
      <span className="text-muted-foreground text-xs font-mono select-none pointer-events-none">
        {defaults.label}
      </span>
    </div>
  );
}
