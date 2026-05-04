interface Props {
  settings: Record<string, string>;
}

export default function AnnouncementBar({ settings }: Props) {
  // Don't render if disabled from admin panel
  if (settings.announcement_bar_enabled === "false") return null;

  let announcements: string[] = [];
  try {
    announcements = JSON.parse(settings.announcement_items || "[]");
  } catch {
    announcements = ["🚚 Free Delivery on orders above ₹199"];
  }

  if (!announcements.length) return null;

  return (
    <div className="bg-[var(--brand-primary)] overflow-hidden py-2.5 relative">
      <div className="animate-marquee flex whitespace-nowrap">
        {[...announcements, ...announcements].map((text, i) => (
          <span
            key={i}
            className="mx-8 text-white text-xs sm:text-sm font-medium tracking-wide"
          >
            {text}
          </span>
        ))}
      </div>
    </div>
  );
}
