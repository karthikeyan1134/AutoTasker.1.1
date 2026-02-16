import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "AutoTasker — Turn Text Into Tasks",
  description:
    "Paste any email, message, or meeting notes. AutoTasker uses Gemini AI to extract every actionable task, assign priorities, and detect due dates automatically.",
  keywords: ["task extraction", "AI productivity", "Gemini AI", "task manager"],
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
