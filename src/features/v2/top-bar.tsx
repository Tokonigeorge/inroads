import Link from "next/link";

/**
 * The top of every Inroads 2 screen: the wordmark, the way back to the current app, and your
 * photo (initials for now), which opens You: goals, profile and settings.
 */
export function TopBar({ right }: { right?: React.ReactNode }) {
  return (
    <div className="v2-top ir-over">
      <span className="v2-logo">inroads</span>
      <span className="v2-top__end">
        {right}
        <Link href="/today">Back to the current app</Link>
        <Link href="/v2/you" className="v2-me" aria-label="You: goals, profile and settings" />
      </span>
    </div>
  );
}
