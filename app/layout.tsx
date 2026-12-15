
import type { Metadata } from "next";
import { Lora, DM_Sans } from "next/font/google";
import "./globals.css";

// Heading font
const lora = Lora({
  variable: "--font-lora",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

// Main interface font
const dmSans = DM_Sans({
  variable: "--font-dm-sans",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

// Website information
// Website information
export const metadata: Metadata = {
  title: "ZenTrack | Your Career Companion",
  description:
    "Track job applications, manage deadlines, and organize your career journey with ZenTrack.",
};

// Root layout of the application
export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={`${lora.variable} ${dmSans.variable}`}>
        {children}
      </body>
    </html>
  );
}
