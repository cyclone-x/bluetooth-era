"use client";

import { useEffect, useState } from "react";

const formatter = new Intl.DateTimeFormat("en-IN", {
  timeZone: "Asia/Kolkata",
  hour: "numeric",
  minute: "2-digit",
  hour12: true,
});

function splitParts(date: Date) {
  const parts = formatter.formatToParts(date);
  const hour = parts.find((p) => p.type === "hour")?.value ?? "";
  const minute = parts.find((p) => p.type === "minute")?.value ?? "";
  const dayPeriod = parts.find((p) => p.type === "dayPeriod")?.value ?? "";
  return { hour, minute, dayPeriod };
}

export default function Clock() {
  const [{ hour, minute, dayPeriod }, setParts] = useState(() => splitParts(new Date()));

  useEffect(() => {
    const id = setInterval(() => setParts(splitParts(new Date())), 1000);
    return () => clearInterval(id);
  }, []);

  return (
    <div className="font-mono text-sm text-cream-100/90 tabular tracking-tight">
      <span>{hour}</span>
      <span className="blink">:</span>
      <span>{minute}</span>
      <span className="ml-1 text-[10px] uppercase text-cream-100/60">{dayPeriod}</span>
    </div>
  );
}
