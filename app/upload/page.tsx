"use client";

import { ArrowRight, UploadCloud } from "lucide-react";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ActionButton, AppShell, PageSection, StepHeader } from "@/components/ui";
import { goalLabels, styleLabels } from "@/lib/catalog";
import { readDraft, writeDraft } from "@/lib/storage";
import { GoalKey, StyleKey } from "@/lib/types";

const styleDescriptions: Record<StyleKey, string> = {
  natural: "自然光と木の質感を活かした、肩の力が抜ける部屋。",
  nordic: "明るい色とやさしい素材で、毎日使いやすい空間へ。",
  modern: "線を少なく整えた、静かで洗練された生活空間。",
  japandi: "和の落ち着きと現代的な余白を合わせた、穏やかな部屋。",
  hotel: "照明と素材感で、夜の時間まで心地よく見える部屋。",
};

const goalDescriptions: Record<GoalKey, string> = {
  work: "ものの見え方を整えて、生活感を抑えた印象にします。",
  family: "視線の抜けと余白をつくり、開放感を感じやすくします。",
  relax: "照明、素材、重心を調整して、落ち着ける空気を作ります。",
  premium: "色、質感、配置のまとまりで印象を引き上げます。",
};

const styles: StyleKey[] = ["natural", "nordic", "modern", "japandi", "hotel"];
const goals: GoalKey[] = ["work", "family", "relax", "premium"];

export default function UploadPage() {
  const router = useRouter();
  const [photo, setPhoto] = useState<string | undefined>();
  const [selectedStyle, setSelectedStyle] = useState<StyleKey | undefined>();
  const [selectedGoal, setSelectedGoal] = useState<GoalKey | undefined>();

  useEffect(() => {
    const draft = readDraft();
    setPhoto(draft.uploadedPhoto);
    setSelectedStyle(draft.style);
    setSelectedGoal(draft.goal);
  }, []);

  async function onFile(file?: File) {
    if (!file) return;
    try {
      const value = await compressImage(file);
      setPhoto(value);
      writeDraft({ uploadedPhoto: value, preservedCategories: [] });
    } catch {
      const reader = new FileReader();
      reader.onload = () => {
        const value = String(reader.result);
        setPhoto(value);
        writeDraft({ uploadedPhoto: value, preservedCategories: [] });
      };
      reader.readAsDataURL(file);
    }
  }

  function chooseStyle(style: StyleKey) {
    setSelectedStyle(style);
    writeDraft({
      style,
      budget: "300to500k",
      goal: selectedGoal,
      preservedCategories: [],
    });
  }

  function chooseGoal(goal: GoalKey) {
    setSelectedGoal(goal);
    writeDraft({
      goal,
      budget: "300to500k",
      style: selectedStyle,
      preservedCategories: [],
    });
  }

  function confirm() {
    if (!photo || !selectedStyle || !selectedGoal) return;
    writeDraft({
      style: selectedStyle,
      goal: selectedGoal,
      budget: "300to500k",
      preservedCategories: [],
      templateId: undefined,
    });
    router.push("/templates");
  }

  return (
    <AppShell>
      <PageSection>
        <StepHeader
          eyebrow="Start"
          title="写真と方向性を選ぶ"
          description="好きな雰囲気と重視したいポイントを選び、部屋の写真をアップロードしてください。最後に生成ボタンから提案へ進みます。"
        />
        <div className="mt-10 space-y-8">
          <section className="rounded-[32px] border border-line bg-white p-6 shadow-sm">
            <p className="text-sm font-semibold uppercase tracking-[0.18em] text-clay">Style</p>
            <h2 className="mt-2 text-2xl font-semibold text-ink">好きなインテリアスタイル</h2>
            <div className="mt-6 grid gap-3 md:grid-cols-5">
              {styles.map((style) => (
                <button
                  key={style}
                  onClick={() => chooseStyle(style)}
                  className={`focus-ring flex min-h-[132px] flex-col justify-between rounded-[22px] border p-4 text-left transition ${
                    selectedStyle === style
                      ? "border-ink bg-ink text-white"
                      : "border-line bg-warm text-ink hover:border-neutral-300 hover:bg-white"
                  }`}
                >
                  <p className="text-base font-semibold">{styleLabels[style]}</p>
                  <p className={`mt-3 text-xs leading-5 ${selectedStyle === style ? "text-white/75" : "text-neutral-600"}`}>
                    {styleDescriptions[style]}
                  </p>
                </button>
              ))}
            </div>
          </section>

          <section className="rounded-[32px] border border-line bg-white p-6 shadow-sm">
            <p className="text-sm font-semibold uppercase tracking-[0.18em] text-clay">Focus</p>
            <h2 className="mt-2 text-2xl font-semibold text-ink">重視したいポイント</h2>
            <div className="mt-6 grid gap-3 md:grid-cols-4">
              {goals.map((goal) => (
                <button
                  key={goal}
                  onClick={() => chooseGoal(goal)}
                  className={`focus-ring flex min-h-[124px] flex-col justify-between rounded-[22px] border p-4 text-left transition ${
                    selectedGoal === goal
                      ? "border-ink bg-ink text-white"
                      : "border-line bg-warm text-ink hover:border-neutral-300 hover:bg-white"
                  }`}
                >
                  <p className="text-base font-semibold">{goalLabels[goal]}</p>
                  <p className={`mt-3 text-xs leading-5 ${selectedGoal === goal ? "text-white/75" : "text-neutral-600"}`}>
                    {goalDescriptions[goal]}
                  </p>
                </button>
              ))}
            </div>
          </section>

          <section className="rounded-[32px] border border-line bg-white p-6 shadow-sm">
            <p className="text-sm font-semibold uppercase tracking-[0.18em] text-clay">Photo</p>
            <h2 className="mt-2 text-2xl font-semibold text-ink">部屋の写真をアップロード</h2>
            <div className="mt-6 grid gap-5 lg:grid-cols-[0.9fr_1.1fr]">
              <label className="flex min-h-[300px] cursor-pointer flex-col items-center justify-center rounded-[28px] border border-dashed border-neutral-300 bg-warm p-8 text-center transition hover:border-clay hover:bg-white">
                <UploadCloud className="text-clay" size={38} />
                <p className="mt-5 text-lg font-semibold text-ink">写真をアップロード</p>
                <p className="mt-2 max-w-sm text-sm leading-6 text-neutral-500">
                  部屋全体が入る写真がおすすめです。画像はこのブラウザ内だけに保存されます。
                </p>
                <input
                  className="sr-only"
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  onChange={(event) => onFile(event.target.files?.[0])}
                />
              </label>
              <div className="overflow-hidden rounded-[28px] border border-line bg-warm">
                {photo ? (
                  <img src={photo} alt="Uploaded room" className="aspect-[4/3] h-full w-full object-cover" />
                ) : (
                  <div className="flex aspect-[4/3] h-full w-full items-center justify-center p-8 text-center text-sm text-neutral-500">
                    アップロード後、ここにプレビューが表示されます。
                  </div>
                )}
              </div>
            </div>
          </section>

          <div className="flex justify-end">
            <ActionButton disabled={!photo || !selectedStyle || !selectedGoal} onClick={confirm}>
              この内容で確認
              <ArrowRight size={16} />
            </ActionButton>
          </div>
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
