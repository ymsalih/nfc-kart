import { MessageSquareText } from "lucide-react";
import type { BlockViewProps } from "../types";
import { BlockSection, externalLinkProps, secondaryButtonClass } from "../ui";
import type { GoogleReviewData } from "./schema";

export function GoogleReviewView({ data, context }: BlockViewProps<GoogleReviewData>) {
  if (!data.url || !context.externalLinks) return null;
  return (
    <BlockSection title="Memnun kaldınız mı?">
      <p className="max-w-prose leading-relaxed text-(--ink)">
        Google&apos;da yazacağınız kısa bir yorum bize çok yardımcı olur.
      </p>
      <a href={data.url} {...externalLinkProps} className={`${secondaryButtonClass} mt-4`}>
        <MessageSquareText aria-hidden className="size-5" />
        Google&apos;da yorum yaz
      </a>
    </BlockSection>
  );
}
