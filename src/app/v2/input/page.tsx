import { Suspense } from "react";
import { InputScreen } from "@/features/v2/input-screen";
import { TopBar } from "@/features/v2/top-bar";

export const metadata = { title: "Input" };

/** Input (Inroads 2, step 3): tell Inroads what happened; it sorts it into people and what to remember. */
export default function InputPage() {
  return (
    <main className="v2-page">
      <header className="v2-head">
        <span className="ir-blob" />
        <TopBar />
        <h1 className="v2-title ir-over">Input</h1>
        <p className="v2-say ir-over">Tell me what happened. I&apos;ll sort it into people and what to remember, and you check it before anything is saved.</p>
      </header>
      <Suspense fallback={<span className="ir-skel" style={{ display: "block", height: 140, borderRadius: 24 }} />}>
        <InputScreen />
      </Suspense>
    </main>
  );
}
