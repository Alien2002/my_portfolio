import "@/styles/globals.css";
import type { AppProps } from "next/app";
import { JetBrains_Mono, Unbounded } from "next/font/google";

const display = Unbounded({ subsets: ["latin"], variable: "--font-display" });
const mono = JetBrains_Mono({ subsets: ["latin"], variable: "--font-mono" });

export default function App({ Component, pageProps }: AppProps) {
  return (
    <div className={`${display.variable} ${mono.variable}`}>
      <Component {...pageProps} />
    </div>
  );
}
