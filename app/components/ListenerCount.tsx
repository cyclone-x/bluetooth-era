"use client";

import { useEffect, useState } from "react";

const BASE = 1240;

export default function ListenerCount() {
  const [count, setCount] = useState(BASE);

  useEffect(() => {
    const id = setInterval(() => {
      setCount((c) => {
        const drift = Math.round((Math.random() - 0.5) * 6);
        return Math.max(BASE - 60, Math.min(BASE + 60, c + drift));
      });
    }, 4000);
    return () => clearInterval(id);
  }, []);

  return (
    <div className="flex items-center gap-1.5 font-mono text-xs text-cream-100/80">
      <span className="relative flex h-1.5 w-1.5">
        <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-signal-400 opacity-60" />
        <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-signal-400" />
      </span>
      <span className="tabular">{count.toLocaleString("en-IN")}</span>
      <span className="hidden text-cream-100/50 sm:inline">tuned in</span>
    </div>
  );
}
