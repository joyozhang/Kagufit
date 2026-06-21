"use client";

import { useEffect, useState } from "react";
import { AppShell, ButtonLink, EmptyState, PageSection, StepHeader } from "@/components/ui";
import { PlanCard } from "@/components/plan-card";
import { readSavedPlans } from "@/lib/storage";
import { CoordinationPlan } from "@/lib/types";

export default function SavedPage() {
  const [plans, setPlans] = useState<CoordinationPlan[]>([]);

  useEffect(() => {
    setPlans(readSavedPlans());
  }, []);

  return (
    <AppShell>
      <PageSection>
        <StepHeader
          eyebrow="My Plans"
          title="保存したコーディネート"
          description="気に入った提案を後から比較できます。MVPではブラウザのlocalStorageに保存しています。"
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
              title="保存済みの提案はありません"
              body="方案详情页で「保存する」を押すと、ここに表示されます。"
              action={<ButtonLink href="/upload">写真をアップロード</ButtonLink>}
            />
          </div>
        )}
      </PageSection>
    </AppShell>
  );
}
