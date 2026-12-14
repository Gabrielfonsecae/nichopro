import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "NichoPro | Sua foto. Design nível agência.",
  description: "630 prompts prontos por nicho para transformar a foto do seu produto em design nível agência.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="pt-BR">
      <body className="min-h-screen antialiased">{children}</body>
    </html>
  );
}
