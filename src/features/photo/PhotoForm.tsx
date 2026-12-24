"use client";

import { useEffect, useId, useRef, useState, useTransition } from "react";
import { ActionButton, ResultMessage } from "@/components/form";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { type ActionResult, failure } from "@/lib/action-result";
import { removePhoto, uploadPhoto } from "./actions";
import { PHOTO_SIZE, placeImage } from "./crop";

/**
 * Panel ve yönetimde ortak. Fotoğraf telefonda kırpılıp küçültülür, sunucuya yalnızca bu küçük kopya gider:
 * çekildiği yer gibi gizli bilgiler asıl dosyada kalır.
 */
export function PhotoForm({ profileId, photoHref }: { profileId: string; photoHref: string | null }) {
  const id = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [image, setImage] = useState<ImageBitmap | null>(null);
  // Portrede yüz genelde üst yarıdadır.
  const [position, setPosition] = useState(0.3);
  const [isWhole, setIsWhole] = useState(false);
  const [result, setResult] = useState<ActionResult | null>(null);
  const [isPending, startTransition] = useTransition();

  useEffect(() => {
    const context = canvasRef.current?.getContext("2d");
    if (!image || !context) return;
    const box = placeImage(image.width, image.height, { position, isWhole });
    context.fillStyle = "#ffffff";
    context.fillRect(0, 0, PHOTO_SIZE, PHOTO_SIZE);
    context.imageSmoothingQuality = "high";
    context.drawImage(image, box.x, box.y, box.width, box.height);
  }, [image, position, isWhole]);

  const reset = () => {
    setImage(null);
    if (inputRef.current) inputRef.current.value = "";
  };
  const choose = async (file: File | undefined) => {
    setResult(null);
    if (!file) return setImage(null);
    try {
      const next = await createImageBitmap(file);
      setPosition(next.height > next.width ? 0.3 : 0.5);
      setIsWhole(false);
      setImage(next);
    } catch {
      reset();
      setResult(failure("Bu dosya açılamadı. JPG ya da PNG bir fotoğraf seçin."));
    }
  };
  const save = () => startTransition(async () => {
    const blob = await new Promise<Blob | null>((resolve) => canvasRef.current!.toBlob(resolve, "image/jpeg", 0.86));
    const formData = new FormData();
    if (blob) formData.set("photo", blob, "foto.jpg");
    const next = await uploadPhoto(profileId, formData);
    setResult(next && !next.ok ? failure(next.fields?.photo ?? next.message) : next);
    if (next?.ok) reset();
  });

  return (
    <div className="max-w-xl space-y-5">
      {photoHref && !image && (
        <div className="flex items-center gap-5">
          {/* Küçük ve hazır boyutlu tek dosya, next/image'a gerek yok. */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={photoHref} alt="Şu anki fotoğraf" width={96} height={96} className="size-24 rounded-full border object-cover" />
          <ActionButton variant="outline" size="sm" action={removePhoto.bind(null, profileId)}>Fotoğrafı kaldır</ActionButton>
        </div>
      )}
      <div className="space-y-1.5">
        <Label htmlFor={id}>{photoHref ? "Yeni fotoğraf ya da logo" : "Fotoğraf ya da logo"}</Label>
        <Input
          ref={inputRef} id={id} type="file" accept="image/*" aria-describedby={`${id}-note`}
          className="h-auto cursor-pointer py-2 file:mr-3 file:cursor-pointer" onChange={(event) => choose(event.target.files?.[0])}
        />
        <p id={`${id}-note`} className="text-sm text-muted-foreground">İsteğe bağlı. Sayfanın üstünde yuvarlak görünür, sayfayı açan herkes görebilir.</p>
      </div>
      {image && (
        <div className="space-y-5">
          <canvas ref={canvasRef} width={PHOTO_SIZE} height={PHOTO_SIZE} role="img" aria-label="Fotoğrafın sayfadaki hali" className="size-40 rounded-full border" />
          {!isWhole && image.width !== image.height && (
            <div className="max-w-xs space-y-1.5">
              <Label htmlFor={`${id}-position`}>{image.height > image.width ? "Yukarı ya da aşağı kaydır" : "Sola ya da sağa kaydır"}</Label>
              <input
                id={`${id}-position`} type="range" min={0} max={1} step={0.01} value={position}
                className="h-11 w-full cursor-pointer accent-primary" onChange={(event) => setPosition(event.target.valueAsNumber)}
              />
            </div>
          )}
          <label className="flex min-h-11 cursor-pointer items-center gap-3">
            <input type="checkbox" checked={isWhole} className="size-5 accent-primary" onChange={(event) => setIsWhole(event.target.checked)} />
            Kırpma, tamamını sığdır (logo için)
          </label>
          <div className="flex flex-wrap gap-3">
            <Button type="button" disabled={isPending} onClick={save}>{isPending ? "Bekleyin…" : "Fotoğrafı kaydet"}</Button>
            <Button type="button" variant="outline" disabled={isPending} onClick={reset}>Vazgeç</Button>
          </div>
        </div>
      )}
      <ResultMessage result={result} />
    </div>
  );
}
