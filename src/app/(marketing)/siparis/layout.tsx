import Link from "next/link";
import { BrandLink } from "../../BrandLink";
import { SiteFooter } from "../SiteFooter";
import { OrderProvider } from "./OrderContext";

export default function OrderLayout({ children }: LayoutProps<"/siparis">) {
  return (
    <div className="flex min-h-dvh flex-col">
      <header className="mx-auto flex w-full max-w-[70rem] items-center justify-between gap-4 px-5 pt-4 sm:px-8">
        <BrandLink />
        <Link href="/giris" className="flex min-h-11 items-center font-medium">Giriş yap</Link>
      </header>
      <main className="mx-auto w-full max-w-[70rem] flex-1 px-5 pt-8 pb-16 sm:px-8 sm:pt-12 sm:pb-24"><OrderProvider>{children}</OrderProvider></main>
      <SiteFooter />
    </div>
  );
}
