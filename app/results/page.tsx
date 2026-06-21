"use client";

import { useEffect, useState } from "react";
import { AppShell, ButtonLink, EmptyState, PageSection, StepHeader } from "@/components/ui";
import { PlanCard } from "@/components/plan-card";
import { generatePlans } from "@/lib/recommendation";
import { CoordinationPlan } from "@/lib/types";
import { compactDraftPhoto, readPlans, writePlans } from "@/lib/storage";

export default function ResultsPage() {
  const [plans, setPlans] = useState<CoordinationPlan[]>([]);

  useEffect(() => {
    const stored = readPlans();
    if (stored.length) {
      setPlans(stored);
      return;
    }

    const fallback = generatePlans(compactDraftPhoto());
    try {
      writePlans(fallback);
    } catch {
      // localStorage may be full in MVP demos; rendering should still continue.
    }
    setPlans(fallback);
  }, []);

  return (
    <AppShell>
      <PageSection>
        <StepHeader
          eyebrow="Result"
          title="3つのコーディネート案"
          description="省钱版・平衡版・高级感版の3案を作成しました。詳細画面で家具を固定したり、単品だけ入れ替えたりできます。"
        />
        {plans.length ? (
          <div className="mt-10 grid gap-6 lg:grid-cols-3">
            {plans.map((plan) => (
              <PlanCard key={plan.id} plan={plan} />
            ))}
          </div>
        ) : (
          <div className="mt-12">
            <EmptyState
              title="まだ提案がありません"
              body="写真アップロードから開始して、条件を選ぶと3つの提案が生成されます。"
              action={<ButtonLink href="/upload">写真をアップロード</ButtonLink>}
            />
          </div>
        )}
      </PageSection>
    </AppShell>
  );
}
