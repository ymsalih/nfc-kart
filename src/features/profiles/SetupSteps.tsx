import { Check } from "lucide-react";
import Link from "next/link";

export interface SetupStep {
  title: string;
  text: string;
  href?: string;
  isDone: boolean;
  isOptional?: boolean;
}

/** Yeni müşteride sırada ne olduğunu gösterir. Zorunlu adımlar bitince kendiliğinden kaybolur. */
export function SetupSteps({ steps }: { steps: SetupStep[] }) {
  const next = steps.find((step) => !step.isDone && !step.isOptional);
  if (!next) return null;
  return (
    <section aria-labelledby="adimlar" className="rounded-xl bg-muted p-4 sm:p-5">
      <h2 id="adimlar" className="text-lg font-semibold">Sırada ne var?</h2>
      <ol className="mt-3 space-y-1">
        {steps.map((step, index) => (
          <li key={step.title} aria-current={step === next ? "step" : undefined} className="flex gap-3 py-1.5">
            <span className={`grid size-6 shrink-0 place-content-center rounded-full border text-sm ${step.isDone ? "border-transparent bg-success text-white" : step === next ? "border-transparent bg-primary text-primary-foreground" : "bg-background"}`}>
              {step.isDone ? <><Check aria-hidden className="size-4" strokeWidth={3} /><span className="sr-only">Bitti</span></> : index + 1}
            </span>
            <div className="min-w-0">
              {step.href && !step.isDone
                ? <Link href={step.href} className="font-medium underline underline-offset-4">{step.title}</Link>
                : <p className={step.isDone ? "text-muted-foreground" : "font-medium"}>{step.title}</p>}
              {!step.isDone && <p className="text-sm text-muted-foreground">{step.text}{step.isOptional && " İsteğe bağlı."}</p>}
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}
