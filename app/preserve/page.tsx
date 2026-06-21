"use client";

import { Check } from "lucide-react";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { AppShell, PageSection, StepHeader, ActionButton } from "@/components/ui";
import { categoryLabels, preserveOptions } from "@/lib/catalog";
import { readDraft, writeDraft } from "@/lib/storage";
import { FurnitureCategory } from "@/lib/types";

export default function PreservePage() {
  const router = useRouter();
  const [selected, setSelected] = useState<FurnitureCategory[]>([]);

  useEffect(() => {
    setSelected(readDraft().preservedCategories);
  }, []);

  function toggle(category: FurnitureCategory) {
    const next = selected.includes(category)
      ? selected.filter((item) => item !== category)
      : [...selected, category];
    setSelected(next);
    writeDraft({ preservedCategories: next });
  }

  return (
    <AppShell>
      <PageSection>
        <StepHeader
          eyebrow="Step 2"
          title="残したい家具を選ぶ"
          description="ここで選んだ家具カテゴリは、新しいSKU提案から除外されます。既存家具として結果ページにも表示します。"
        />
        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {preserveOptions.map((category) => {
            const active = selected.includes(category);
            return (
              <button
                key={category}
                onClick={() => toggle(category)}
                className={`focus-ring flex min-h-28 items-center justify-between rounded-[26px] border p-6 text-left transition ${
                  active ? "border-ink bg-ink text-white" : "border-line bg-white text-ink hover:border-neutral-300"
                }`}
              >
                <span className="text-lg font-semibold">{categoryLabels[category]}を残す</span>
                <span
                  className={`grid h-8 w-8 place-items-center rounded-full ${
                    active ? "bg-white text-ink" : "bg-warm text-neutral-400"
                  }`}
                >
                  <Check size={17} />
                </span>
              </button>
            );
          })}
        </div>
        <div className="mt-8 flex justify-between gap-3">
          <ActionButton variant="secondary" onClick={() => router.push("/upload")}>
            戻る
          </ActionButton>
          <ActionButton onClick={() => router.push("/configure")}>スタイルを選ぶ</ActionButton>
        </div>
      </PageSection>
    </AppShell>
  );
}
