import { FileText } from "lucide-react";
import type { BlockViewProps } from "../types";
import { externalLinkProps, primaryButtonClass } from "../ui";
import type { CvData } from "./schema";

export function CvView({ context }: BlockViewProps<CvData>) {
  return (
    <section aria-label="CV">
      <a href={context.cvHref} {...externalLinkProps} className={`${primaryButtonClass} w-full`}>
        <FileText aria-hidden className="size-5 shrink-0" />
        CV&apos;yi aç <span className="font-medium">(PDF)</span>
      </a>
    </section>
  );
}
