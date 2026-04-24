import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "WriteWell — AI English Writing Coach",
  description:
    "Improve your English writing with instant AI-powered feedback. Practice grammar, clarity, and style with Hugging Face models.",
  keywords: ["English learning", "writing practice", "AI feedback", "grammar"],
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
