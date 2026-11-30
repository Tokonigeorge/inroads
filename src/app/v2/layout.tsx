import type { Metadata } from "next";
import { DM_Sans, Shrikhand } from "next/font/google";
import { AppProviders } from "@/features/shell/app-providers";
import { Dock } from "@/features/v2/dock";
import "@/features/v2/v2.css";
import "@/features/v2/shell.css";

/** Cream day type: DM Sans for text, Shrikhand for the wordmark and one word a screen (Bricolage comes from the root layout). */
const dmSans = DM_Sans({ variable: "--font-dm-sans", subsets: ["latin", "latin-ext"], display: "swap", axes: ["opsz"] });
const shrikhand = Shrikhand({ variable: "--font-shrikhand", subsets: ["latin"], weight: "400", display: "swap" });

export const metadata: Metadata = { title: { default: "Inroads 2", template: "%s · Inroads 2" } };

/**
 * Inroads 2 (DECISIONS #215): the new interface, built alongside the current app on the same data.
 * Its styles live under `.v2` so nothing here changes the current app.
 */
export default function V2Layout({ children }: LayoutProps<"/v2">) {
  return (
    <AppProviders>
      <div className={`v2 ir ${dmSans.variable} ${shrikhand.variable}`}>
        {children}
        <Dock />
      </div>
    </AppProviders>
  );
}
