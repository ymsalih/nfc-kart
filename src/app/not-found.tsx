import type { Metadata } from "next";
import Link from "next/link";
import { Notice, noticeButtonClass } from "./Notice";

export const metadata: Metadata = { title: "Sayfa bulunamadı" };

export default function NotFound() {
  return (
    <Notice title="Sayfa bulunamadı" text="Aradığınız sayfa kaldırılmış ya da adresi yanlış yazılmış olabilir.">
      <Link href="/" className={noticeButtonClass}>Ana sayfaya git</Link>
    </Notice>
  );
}
