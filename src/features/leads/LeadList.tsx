"use client";

import { useState } from "react";
import { ActionButton } from "@/components/form";
import { Button } from "@/components/ui/button";
import { formatPhone, whatsappUrl } from "@/lib/phone";
import { deleteLead, setLeadContacted } from "./owner-actions";
import type { LeadRow } from "./queries";

const formatDate = (value: string) => new Date(value).toLocaleString("tr-TR", {
  day: "numeric", month: "long", hour: "2-digit", minute: "2-digit", timeZone: "Europe/Istanbul",
});

export function LeadList({ leads, ownerName }: { leads: LeadRow[]; ownerName: string }) {
  return (
    <ul className="divide-y border-y">
      {leads.map((lead) => <LeadItem key={lead.id} lead={lead} ownerName={ownerName} />)}
    </ul>
  );
}

function LeadItem({ lead: { id, name, phone, note, status, created_at: createdAt }, ownerName }: { lead: LeadRow; ownerName: string }) {
  const [isDeleting, setIsDeleting] = useState(false);
  const isContacted = status === "contacted";
  return (
    <li className="space-y-3 py-4">
      <div>
        <div className="flex items-baseline justify-between gap-3">
          <h3 className="min-w-0 font-medium break-words">{name}</h3>
          <time dateTime={createdAt} className="shrink-0 text-sm text-muted-foreground">{formatDate(createdAt)}</time>
        </div>
        <p className="tabular-nums">{formatPhone(phone)}</p>
        {note && <p className="mt-1 break-words whitespace-pre-line text-muted-foreground">{note}</p>}
      </div>
      {isDeleting ? (
        <div role="group" aria-label={`${name}: silme onayı`} className="flex flex-wrap items-center gap-2">
          <p className="w-full sm:w-auto sm:pr-2">Bu numara silinsin mi? Geri alınamaz.</p>
          <ActionButton variant="destructive" action={deleteLead.bind(null, id)}>Evet, sil</ActionButton>
          <Button type="button" variant="outline" autoFocus onClick={() => setIsDeleting(false)}>Vazgeç</Button>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-2 sm:flex">
          <Button asChild variant={isContacted ? "outline" : "default"}>
            <a href={`tel:${phone}`} aria-label={`${name}: ara`}>Ara</a>
          </Button>
          <Button asChild variant="outline">
            <a
              href={whatsappUrl(phone, `Merhaba ${name}, ben ${ownerName}. Sayfamdan numaranızı bırakmıştınız.`)}
              target="_blank" rel="noreferrer" aria-label={`${name}: WhatsApp'tan yaz`}
            >
              WhatsApp
            </a>
          </Button>
          <ActionButton variant="outline" aria-label={`${name}: ${isContacted ? "aranmadı işaretle" : "arandı işaretle"}`} action={setLeadContacted.bind(null, id, !isContacted)}>
            {isContacted ? "Aranmadı işaretle" : "Arandı işaretle"}
          </ActionButton>
          <Button type="button" variant="ghost" className="text-destructive" aria-label={`${name}: sil`} onClick={() => setIsDeleting(true)}>Sil</Button>
        </div>
      )}
    </li>
  );
}
