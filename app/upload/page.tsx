"use client";

import { UploadCloud } from "lucide-react";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { AppShell, PageSection, StepHeader, ActionButton } from "@/components/ui";
import { readDraft, writeDraft } from "@/lib/storage";

export default function UploadPage() {
  const router = useRouter();
  const [photo, setPhoto] = useState<string | undefined>();

  useEffect(() => {
    setPhoto(readDraft().uploadedPhoto);
  }, []);

  async function onFile(file?: File) {
    if (!file) return;
    try {
      const value = await compressImage(file);
      setPhoto(value);
      writeDraft({ uploadedPhoto: value });
    } catch {
      const reader = new FileReader();
      reader.onload = () => {
        const value = String(reader.result);
        setPhoto(value);
        writeDraft({ uploadedPhoto: value });
      };
      reader.readAsDataURL(file);
    }
  }

  return (
    <AppShell>
      <PageSection>
        <StepHeader
          eyebrow="Step 1"
          title="リビングの写真をアップロード"
          description="明るい時間帯に撮った、部屋全体が入る写真がおすすめです。MVPでは画像解析はmockですが、この写真を各提案の前提として保存します。"
        />
        <div className="mt-10 grid gap-8 lg:grid-cols-[0.9fr_1.1fr]">
          <label className="flex min-h-[360px] cursor-pointer flex-col items-center justify-center rounded-[32px] border border-dashed border-neutral-300 bg-white/70 p-8 text-center transition hover:border-clay hover:bg-white">
            <UploadCloud className="text-clay" size={38} />
            <p className="mt-5 text-lg font-semibold text-ink">写真をアップロード</p>
            <p className="mt-2 max-w-sm text-sm leading-6 text-neutral-500">
              JPG / PNG に対応。画像はブラウザの localStorage のみに保存されます。
            </p>
            <input
              className="sr-only"
              type="file"
              accept="image/png,image/jpeg,image/webp"
              onChange={(event) => onFile(event.target.files?.[0])}
            />
          </label>
          <div className="overflow-hidden rounded-[32px] border border-line bg-white shadow-sm">
            {photo ? (
              <img src={photo} alt="Uploaded living room" className="aspect-[4/3] h-full w-full object-cover" />
            ) : (
              <div className="flex aspect-[4/3] h-full w-full items-center justify-center bg-warm p-8 text-center text-sm text-neutral-500">
                アップロード後、ここにプレビューが表示されます。
              </div>
            )}
          </div>
        </div>
        <div className="mt-8 flex justify-end">
          <ActionButton disabled={!photo} onClick={() => router.push("/preserve")}>
            残したい家具を選ぶ
          </ActionButton>
        </div>
      </PageSection>
    </AppShell>
  );
}

function compressImage(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(reader.error);
    reader.onload = () => {
      const image = new Image();
      image.onerror = reject;
      image.onload = () => {
        const maxSide = 1400;
        const scale = Math.min(1, maxSide / Math.max(image.width, image.height));
        const canvas = document.createElement("canvas");
        canvas.width = Math.round(image.width * scale);
        canvas.height = Math.round(image.height * scale);
        const context = canvas.getContext("2d");
        if (!context) {
          reject(new Error("Canvas is unavailable"));
          return;
        }
        context.drawImage(image, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL("image/jpeg", 0.82));
      };
      image.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}
