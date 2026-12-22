import type { Metadata } from "next";
import { Inter, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";
import { TooltipProvider } from "@/components/ui/tooltip";
import { Toaster } from "@/components/ui/sonner";
import { AppProviders } from "@/components/providers/app-providers";
import { StatePreviewBar } from "@/components/shared/state-preview";

// Body/UI font and heading font (see UI guidelines section 3)
const inter = Inter({ variable: "--font-inter", subsets: ["latin"] });
const jakarta = Plus_Jakarta_Sans({
  variable: "--font-jakarta",
  subsets: ["latin"],
  weight: ["500", "600", "700"],
});

export const metadata: Metadata = {
  title: { default: "Pavilion — Book your game, not the hassle", template: "%s | Pavilion" },
  description: "Find and book sports turfs and arenas in Bangladesh by the hour.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${inter.variable} ${jakarta.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col">
        <AppProviders>
          <TooltipProvider>{children}</TooltipProvider>
          <Toaster richColors position="bottom-right" />
          <StatePreviewBar />
        </AppProviders>
      </body>
    </html>
  );
}
