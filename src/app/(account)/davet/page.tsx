import type { Metadata } from "next";
import { AcceptLink } from "@/features/auth/AcceptLink";
import { AuthCard } from "../AuthCard";

export const metadata: Metadata = { title: "Davet" };

// Bu sayfa açılınca hiçbir şey doğrulanmaz: WhatsApp önizlemesi linki harcayamaz.
export default function InvitePage() {
  return (
    <AuthCard title="Şifrenizi belirleyin">
      <AcceptLink />
    </AuthCard>
  );
}
