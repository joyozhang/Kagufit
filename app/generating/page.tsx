"use client";

import { CheckCircle2, Loader2 } from "lucide-react";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { AppShell, PageSection } from "@/components/ui";
import { generatePlans } from "@/lib/recommendation";
import {
  addGeneratedResult,
  compactDraftPhoto,
  readResultState,
  regeneratedResultImageUrl,
  writePlans,
} from "@/lib/storage";

const steps = [
  "お部屋の雰囲気を分析しています",
  "選んだスタイルを読み込んでいます",
  "空間のバランスを整えています",
  "コーディネート案を作成しています",
];

export default function GeneratingPage() {
  const router = useRouter();
  const [active, setActive] = useState(0);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setActive((current) => Math.min(current + 1, steps.length));
    }, 650);
    const done = window.setTimeout(() => {
      try {
        const draft = compactDraftPhoto();
        writePlans(generatePlans(draft));
        const resultState = readResultState();
        if (resultState.pendingRegeneration) {
          addGeneratedResult(regeneratedResultImageUrl);
        }
      } catch {
        writePlans(generatePlans(compactDraftPhoto()));
      } finally {
        window.location.assign("/results");
      }
    }, 3200);
    return () => {
      window.clearInterval(timer);
      window.clearTimeout(done);
    };
  }, [router]);

  return (
    <AppShell>
      <PageSection className="flex min-h-[70vh] items-center justify-center">
        <div className="glass w-full max-w-2xl rounded-[36px] p-8 shadow-soft sm:p-12">
          <div className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-ink text-white">
            <Loader2 className="animate-spin" size={28} />
          </div>
          <h1 className="mt-8 text-center text-3xl font-semibold text-ink">コーディネートを生成中</h1>
          <div className="mt-8 grid gap-4">
            {steps.map((step, index) => (
              <div key={step} className="flex items-center gap-3 rounded-[20px] bg-white p-4">
                {index < active ? (
                  <CheckCircle2 className="text-moss" size={21} />
                ) : (
                  <span className="h-5 w-5 rounded-full border border-neutral-300" />
                )}
                <span className="text-sm font-semibold text-neutral-700">{step}</span>
              </div>
            ))}
          </div>
        </div>
      </PageSection>
    </AppShell>
  );
}
