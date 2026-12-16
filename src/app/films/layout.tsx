import { Anton, DM_Mono, Newsreader } from "next/font/google";

// Loaded here rather than in the root layout so only /films downloads them
const anton = Anton({ weight: "400", subsets: ["latin"], variable: "--font-anton" });
const newsreader = Newsreader({ subsets: ["latin"], style: ["normal", "italic"], variable: "--font-newsreader" });
const dmMono = DM_Mono({ weight: ["400", "500"], subsets: ["latin"], variable: "--font-dm-mono" });

export default function FilmsLayout({ children }: { children: React.ReactNode }) {
  return <div className={`${anton.variable} ${newsreader.variable} ${dmMono.variable}`}>{children}</div>;
}
