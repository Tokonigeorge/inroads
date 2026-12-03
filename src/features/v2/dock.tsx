"use client";

import { CalendarDays, Mic, Sun, Users } from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";

const tabs = [
  { href: "/v2", label: "Brief", Icon: Sun },
  { href: "/v2/people", label: "People", Icon: Users },
  { href: "/v2/input", label: "Input", Icon: Mic },
  { href: "/v2/events", label: "Events", Icon: CalendarDays },
] as const;

/**
 * The bottom of every Inroads 2 screen: the one input (anything you type goes to the Input screen,
 * which sorts it into people and what to remember) and the four tabs. Goals and settings
 * are under You, from your photo at the top.
 */
export function Dock() {
  const pathname = usePathname();
  const router = useRouter();
  const [line, setLine] = useState("");
  return (
    <div className="v2-dock">
      <form
        className="ir-input"
        onSubmit={(e) => {
          e.preventDefault();
          const said = line.trim();
          router.push(said ? `/v2/input?line=${encodeURIComponent(said)}` : "/v2/input");
          setLine("");
        }}
      >
        <input value={line} onChange={(e) => setLine(e.target.value)} placeholder="Tell Inroads what happened…" aria-label="Tell Inroads what happened" enterKeyHint="send" />
        {/* The Input screen has the voice note. */}
        <button type="button" className="ir-mic" aria-label="Record a voice note" onClick={() => router.push("/v2/input")}>
          <Mic aria-hidden />
        </button>
      </form>
      <nav className="v2-tabs" aria-label="Inroads 2">
        {tabs.map(({ href, label, Icon }) => {
          const on = href === "/v2" ? pathname === "/v2" : pathname.startsWith(href);
          return (
            <Link key={href} href={href} className="v2-tab" aria-current={on ? "page" : undefined}>
              <Icon aria-hidden strokeWidth={1.75} />
              {label}
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
