"use client";

import { ArrowLeft, ArrowRight, Check } from "lucide-react";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ActionButton, AppShell, PageSection, StepHeader } from "@/components/ui";
import { readDraft, writeDraft } from "@/lib/storage";
import { styleTemplates } from "@/lib/templates";

export default function TemplatesPage() {
  const router = useRouter();
  const [selectedTemplateId, setSelectedTemplateId] = useState<string | undefined>();

  useEffect(() => {
    setSelectedTemplateId(readDraft().templateId);
  }, []);

  function chooseTemplate(templateId: string) {
    setSelectedTemplateId(templateId);
    writeDraft({ templateId });
  }

  function confirm() {
    if (!selectedTemplateId) return;
    writeDraft({ templateId: selectedTemplateId });
    router.push("/generating");
  }

  return (
    <AppShell>
      <PageSection>
        <StepHeader
          eyebrow="Template"
          title="参考にしたいスタイルを選ぶ"
          description="選んだスタイルイメージをもとに、部屋の雰囲気に合わせたコーディネートを作成します。"
        />

        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-5">
          {styleTemplates.map((template, index) => {
            const selected = selectedTemplateId === template.id;
            return (
              <button
                key={template.id}
                onClick={() => chooseTemplate(template.id)}
                className={`focus-ring group overflow-hidden rounded-[26px] border bg-white text-left shadow-sm transition hover:-translate-y-1 hover:shadow-soft ${
                  selected ? "border-ink ring-2 ring-ink/10" : "border-line"
                }`}
              >
                <div className="relative aspect-[4/3] overflow-hidden bg-warm">
                  <img
                    src={template.imageUrl}
                    alt={template.title}
                    className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.03]"
                  />
                  <div className="absolute left-3 top-3 rounded-full bg-white/90 px-3 py-1 text-xs font-semibold text-ink">
                    Style {index + 1}
                  </div>
                  {selected ? (
                    <div className="absolute right-3 top-3 grid h-8 w-8 place-items-center rounded-full bg-ink text-white">
                      <Check size={16} />
                    </div>
                  ) : null}
                </div>
                <div className="p-4">
                  <h2 className="text-base font-semibold text-ink">{template.title}</h2>
                  <p className="mt-2 min-h-10 text-xs leading-5 text-neutral-600">{template.description}</p>
                </div>
              </button>
            );
          })}
        </div>

        <div className="mt-8 flex flex-wrap justify-between gap-3">
          <ActionButton variant="secondary" onClick={() => router.push("/upload")}>
            <ArrowLeft size={16} />
            戻る
          </ActionButton>
          <ActionButton disabled={!selectedTemplateId} onClick={confirm}>
            このスタイルで生成
            <ArrowRight size={16} />
          </ActionButton>
        </div>
      </PageSection>
    </AppShell>
  );
}
