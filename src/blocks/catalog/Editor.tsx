"use client";

import { useFieldArray } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { BlockEditor, type EditorForm, integerValue, PRICE_ERROR, priceValue, TextRow, urlValue, WHOLE_NUMBER_ERROR } from "../editor";
import type { BlockEditorProps } from "../types";
import { type CatalogData, catalogSchema } from "./schema";

const MAX_ITEMS = 50;

export default function CatalogEditor(props: BlockEditorProps<CatalogData>) {
  return (
    <BlockEditor schema={catalogSchema} {...props}>
      {(form) => (
        <>
          <TextRow
            label="Kataloğun linki (isteğe bağlı)" inputMode="url" hint="Kataloğunuz başka bir sitedeyse adresini yazın."
            error={form.formState.errors.catalogUrl} {...form.register("catalogUrl", urlValue)}
          />
          <Items form={form} />
        </>
      )}
    </BlockEditor>
  );
}

function Items({ form }: { form: EditorForm<typeof catalogSchema> }) {
  const { register, control, formState: { errors } } = form;
  const { fields, append, remove } = useFieldArray({ control, name: "items" });
  return (
    <>
      <p className="text-sm text-muted-foreground">Ürün adı dışındakiler boş kalabilir. Aynı kategoriyi yazdığınız ürünler tek başlık altında toplanır.</p>
      {fields.map((field, index) => {
        const error = errors.items?.[index];
        return (
          <fieldset key={field.id} className="space-y-3 rounded-md border p-4">
            <legend className="px-1 text-sm font-medium">{index + 1}. ürün</legend>
            <TextRow label="Ürün" maxLength={60} error={error?.name} {...register(`items.${index}.name`)} />
            <TextRow label="Kategori" maxLength={40} error={error?.category} {...register(`items.${index}.category`)} />
            <div className="grid grid-cols-2 gap-3">
              <TextRow label="Kolideki adet" inputMode="numeric" error={error?.packSize && WHOLE_NUMBER_ERROR} {...register(`items.${index}.packSize`, integerValue)} />
              <TextRow label="En az sipariş" placeholder="2 koli" maxLength={20} error={error?.minOrder} {...register(`items.${index}.minOrder`)} />
              <TextRow label="Bir adedin fiyatı (TL)" inputMode="decimal" error={error?.price && PRICE_ERROR} {...register(`items.${index}.price`, priceValue)} />
            </div>
            <Button type="button" variant="outline" size="sm" onClick={() => remove(index)}>Ürünü kaldır</Button>
          </fieldset>
        );
      })}
      {fields.length < MAX_ITEMS && (
        <Button type="button" variant="outline" className="mr-3" onClick={() => append({ name: "", category: "", packSize: null, minOrder: "", price: null })}>Ürün ekle</Button>
      )}
    </>
  );
}
