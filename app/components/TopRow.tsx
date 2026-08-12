import Clock from "./Clock";
import ListenerCount from "./ListenerCount";

const SOCIALS = [
  { label: "Instagram", href: "#" },
  { label: "YouTube", href: "#" },
];

export default function TopRow() {
  return (
    <div className="fixed inset-x-0 top-0 z-10 flex items-start justify-between px-0">
      <div className="safe-t safe-l fixed">
        <Clock />
      </div>
      <div className="safe-t fixed left-1/2 -translate-x-1/2">
        <ListenerCount />
      </div>
      <div className="safe-t safe-r fixed flex items-center gap-3">
        {SOCIALS.map((s) => (
          <a
            key={s.label}
            href={s.href}
            className="font-mono text-[11px] uppercase tracking-wide text-cream-100/70 transition-colors hover:text-amber-400"
          >
            {s.label}
          </a>
        ))}
      </div>
    </div>
  );
}
