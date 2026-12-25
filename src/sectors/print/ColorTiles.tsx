import { Check } from "lucide-react";
import type { Swatch } from "./design";

/** Kart rengi seçimi: büyük renk karoları. Seçilen kalın çerçeve, onay işareti ve kalın yazıyla ayrılır. */
export function ColorTiles({ name, options, value, onChange }: { name: string; options: readonly Swatch[]; value: string; onChange: (id: string) => void }) {
  return (
    <div className="grid max-w-md grid-cols-4 gap-2.5">
      {options.map(({ id, label, swatch, stripe }) => (
        <label key={id} className="group relative cursor-pointer rounded-2xl p-1.5 ring-1 ring-[#c4c8ce] has-checked:ring-3 has-checked:ring-[#16181c] has-focus-visible:outline-3 has-focus-visible:outline-offset-4">
          <input type="radio" name={name} value={id} checked={id === value} onChange={() => onChange(id)} className="sr-only" />
          <span aria-hidden="true" className="relative block h-16 overflow-hidden rounded-[10px]" style={{ background: swatch }}>
            <span className="absolute inset-x-0 bottom-0 h-3" style={{ background: stripe }} />
            <span className="absolute top-1.5 right-1.5 hidden size-6 place-content-center rounded-full bg-white text-[#16181c] group-has-checked:grid"><Check className="size-4" strokeWidth={3.5} /></span>
          </span>
          <span className="block px-0.5 pt-2 pb-1 text-center text-sm leading-tight group-has-checked:font-semibold">{label}</span>
        </label>
      ))}
    </div>
  );
}
