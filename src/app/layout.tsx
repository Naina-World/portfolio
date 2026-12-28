import "./globals.css";
import { Sora } from "next/font/google";
const font = Sora({ subsets: ["latin"] });
export const metadata = { title: "Naina Kumari, Full Stack Developer", description: "Portfolio of Naina Kumari, MERN full stack developer" };
export default function Layout({ children }: { children: React.ReactNode }) {
  return <html lang="en"><body className={font.className}>{children}</body></html>;
}
