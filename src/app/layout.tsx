import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL("https://nichopro.com.br"),
  title: "NichoPro | Sua foto. Design nível agência.",
  description: "630 prompts prontos por nicho para transformar a foto do seu produto em design nível agência.",
  openGraph: {
    title: "NichoPro | Sua foto. Design nível agência.",
    description: "630 prompts prontos por nicho, com novos comandos toda semana.",
    url: "https://nichopro.com.br",
    siteName: "NichoPro",
    locale: "pt_BR",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "NichoPro | Sua foto. Design nível agência.",
    description: "630 prompts prontos por nicho, com novos comandos toda semana.",
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="pt-BR">
      <body className="min-h-screen antialiased">{children}</body>
    </html>
  );
}
