"use client";

import { ArrowRight, Image as ImageIcon, UploadCloud } from "lucide-react";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ActionButton, AppShell, PageSection, StepHeader } from "@/components/ui";
import { readDraft, writeDraft } from "@/lib/storage";
import { GoalKey, StyleKey } from "@/lib/types";

type StyleOption = {
  key: StyleKey;
  label: string;
  shortLabel: string;
  description: string;
  imagePosition: string;
  palette: string;
};

type GoalOption = {
  key: GoalKey;
  label: string;
  description: string;
};

const styleOptions: StyleOption[] = [
  {
    key: "natural",
    label: "ナチュラル",
    shortLabel: "Natural",
    description: "明るい木目、ベージュ系ファブリック、観葉植物でやわらかく整えるスタイル。",
    imagePosition: "left top",
    palette: "bg-[#d7bea0]",
  },
  {
    key: "nordic",
    label: "北欧ナチュラル",
    shortLabel: "Nordic",
    description: "白壁とライトオークを中心に、軽さと余白を感じるすっきりした空間。",
    imagePosition: "right top",
    palette: "bg-[#c9d2c1]",
  },
  {
    key: "modern",
    label: "シンプルモダン",
    shortLabel: "Modern",
    description: "直線的な家具、低めの色数、グレーやブラックのアクセントで生活感を抑えます。",
    imagePosition: "left center",
    palette: "bg-[#9b9a94]",
  },
  {
    key: "japandi",
    label: "和モダン",
    shortLabel: "Wa modern",
    description: "低めの家具、木格子、和紙照明のようなやわらかい光で落ち着きを作ります。",
    imagePosition: "right center",
    palette: "bg-[#b08a62]",
  },
  {
    key: "hotel",
    label: "ホテルライク",
    shortLabel: "Hotel",
    description: "間接照明、上質な素材感、トープやチャコールで高級感を出すスタイル。",
    imagePosition: "center bottom",
    palette: "bg-[#756657]",
  },
];

const goalOptions: GoalOption[] = [
  {
    key: "work",
    label: "すっきり見せたい",
    description: "ものの見え方を整えて、生活感を抑えた印象にします。",
  },
  {
    key: "family",
    label: "広く見せたい",
    description: "視線の抜けと家具の高さを調整し、開放感を作ります。",
  },
  {
    key: "relax",
    label: "くつろげる空間にしたい",
    description: "照明、素材、余白を整えて、落ち着ける空気を作ります。",
  },
  {
    key: "premium",
    label: "おしゃれに見せたい",
    description: "色、質感、配置のまとまりで印象を引き上げます。",
  },
];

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
          title="写真と好みの方向性を選ぶ"
          description="まずは部屋の写真、好きなインテリアスタイル、重視したいポイントを選んでください。スタイルカードにカーソルを合わせると参考イメージを確認できます。"
        />

        <div className="mt-10 space-y-8">
          <section className="rounded-[32px] border border-line bg-white p-6 shadow-sm">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div>
                <p className="text-sm font-semibold uppercase tracking-[0.18em] text-clay">Style</p>
                <h2 className="mt-2 text-2xl font-semibold text-ink">好きなインテリアスタイル</h2>
              </div>
              <p className="text-sm text-neutral-500">カードにカーソルを合わせると参考画像が表示されます。</p>
            </div>

            <div className="mt-6 grid gap-3 md:grid-cols-5">
              {styleOptions.map((style) => (
                <StyleCard
                  key={style.key}
                  option={style}
                  selected={selectedStyle === style.key}
                  onSelect={() => chooseStyle(style.key)}
                />
              ))}
            </div>
          </section>

          <section className="rounded-[32px] border border-line bg-white p-6 shadow-sm">
            <p className="text-sm font-semibold uppercase tracking-[0.18em] text-clay">Focus</p>
            <h2 className="mt-2 text-2xl font-semibold text-ink">重視したいポイント</h2>
            <div className="mt-6 grid gap-3 md:grid-cols-4">
              {goalOptions.map((goal) => (
                <button
                  key={goal.key}
                  onClick={() => chooseGoal(goal.key)}
                  className={`focus-ring flex min-h-[124px] flex-col justify-between rounded-[22px] border p-4 text-left transition ${
                    selectedGoal === goal.key
                      ? "border-ink bg-ink text-white"
                      : "border-line bg-warm text-ink hover:border-neutral-300 hover:bg-white"
                  }`}
                >
                  <p className="text-base font-semibold">{goal.label}</p>
                  <p className={`mt-3 text-xs leading-5 ${selectedGoal === goal.key ? "text-white/75" : "text-neutral-600"}`}>
                    {goal.description}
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

function StyleCard({
  option,
  selected,
  onSelect,
}: {
  option: StyleOption;
  selected: boolean;
  onSelect: () => void;
}) {
  return (
    <button
      onClick={onSelect}
      className={`group relative min-h-[158px] rounded-[22px] border p-4 text-left transition focus:z-40 ${
        selected
          ? "border-ink bg-ink text-white"
          : "border-line bg-warm text-ink hover:border-neutral-300 hover:bg-white"
      }`}
    >
      <div className="flex items-center justify-between gap-2">
        <span className={`h-5 w-5 rounded-full ${option.palette}`} />
        <span className={`text-[11px] font-semibold uppercase tracking-[0.14em] ${selected ? "text-white/60" : "text-neutral-400"}`}>
          {option.shortLabel}
        </span>
      </div>
      <p className="mt-4 text-base font-semibold">{option.label}</p>
      <p className={`mt-3 text-xs leading-5 ${selected ? "text-white/75" : "text-neutral-600"}`}>{option.description}</p>
      <div className="mt-4 flex items-center gap-1.5 text-[11px] font-semibold text-clay md:hidden">
        <ImageIcon size={13} />
        参考画像あり
      </div>

      <div className="pointer-events-none absolute left-1/2 top-[-246px] z-50 hidden w-[300px] -translate-x-1/2 overflow-hidden rounded-[24px] border border-white/80 bg-white shadow-soft opacity-0 transition duration-150 group-hover:block group-hover:opacity-100 group-focus-visible:block group-focus-visible:opacity-100 md:block md:scale-95 md:group-hover:scale-100 md:group-focus-visible:scale-100">
        <div
          role="img"
          aria-label={`${option.label}の参考イメージ`}
          className="aspect-[4/3] w-full bg-cover"
          style={{
            backgroundImage: "url('/style-previews/image2-style-board.png')",
            backgroundPosition: option.imagePosition,
            backgroundSize: "205% 305%",
          }}
        />
        <div className="p-3">
          <p className="text-sm font-semibold text-ink">{option.label}</p>
          <p className="mt-1 text-xs leading-5 text-neutral-500">{option.description}</p>
        </div>
      </div>
    </button>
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
