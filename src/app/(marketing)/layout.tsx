import { Schibsted_Grotesk } from "next/font/google";

const grotesk = Schibsted_Grotesk({ subsets: ["latin", "latin-ext"], display: "swap" });

export default function MarketingLayout({ children }: LayoutProps<"/">) {
  return <div className={`${grotesk.className} bg-white text-[#16130a]`}>{children}</div>;
}
