import Link from "next/link";
import { notFound } from "next/navigation";
import { TopBar } from "@/features/v2/top-bar";
import { CalendarDays, CircleUser, Mic, Users } from "lucide-react";

/** The tabs Inroads 2 hasn't moved into yet: what's coming, and a way to the same thing in the current app. */
const SECTIONS = {
  people: { Icon: Users, title: "People", soon: "People moves here soon, with each person's page led by your next move.", classic: { href: "/people", label: "Open People" } },
  input: { Icon: Mic, title: "Input", soon: "Tell Inroads anything here: say or type what happened, and it logs it for you. Coming next.", classic: { href: "/today?capture=1", label: "Open Capture" } },
  events: { Icon: CalendarDays, title: "Events", soon: "Events move here after People.", classic: { href: "/rooms", label: "Open Events" } },
  you: { Icon: CircleUser, title: "You", soon: "Your goals, profile and settings move here.", classic: { href: "/goals", label: "Open Goals" } },
} as const;

type Section = keyof typeof SECTIONS;
const isSection = (s: string): s is Section => s in SECTIONS;

export function generateStaticParams() {
  return Object.keys(SECTIONS).map((section) => ({ section }));
}

export async function generateMetadata({ params }: PageProps<"/v2/[section]">) {
  const { section } = await params;
  return { title: isSection(section) ? SECTIONS[section].title : "Not found" };
}

export default async function ComingSoon({ params }: PageProps<"/v2/[section]">) {
  const { section } = await params;
  if (!isSection(section)) notFound();
  const s = SECTIONS[section];
  return (
    <main className="v2-page">
      <header className="v2-head">
        <span className="ir-blob" />
        <TopBar />
        <h1 className="v2-title ir-over">{s.title}</h1>
      </header>
      <section className="v2-soon" aria-label="Coming soon">
        <span className="v2-soon__icon"><s.Icon aria-hidden strokeWidth={1.75} /></span>
        <h2>Coming soon</h2>
        <p>{s.soon}</p>
        <Link href={s.classic.href} className="ir-btn ir-btn--primary">{s.classic.label} in the current app</Link>
      </section>
    </main>
  );
}
