import type { Metadata } from "next";
import { Outfit, Work_Sans } from "next/font/google";
import "./globals.css";


const outfit = Outfit({
  variable: "--font-outfit",
  subsets: ["latin"],
  weight: ["400", "500", "700", "900"],
});

const workSans = Work_Sans({
  variable: "--font-work-sans",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

export const metadata: Metadata = {
  title: "Concurso de Cultura Preventiva",
  description: "Concurso de Cultura Preventiva",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${workSans.variable} ${outfit.variable} h-full antialiased`}
    >
      <body>
        <div className="size-full flex items-center justify-center bg-[var(--bg-main)] overflow-auto p-6">
          <div className="w-full max-w-2xl">{children}</div>
        </div>
      </body>
    </html>
  );
}
