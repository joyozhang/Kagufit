"use client";

import { ArrowLeft, RefreshCw, Save } from "lucide-react";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { useParams } from "next/navigation";
import { FurnitureCard } from "@/components/furniture-card";
import { ActionButton, AppShell, ButtonLink, EmptyState, PageSection, StatusPill } from "@/components/ui";
import { budgetLabels, categoryLabels, goalLabels, styleLabels } from "@/lib/catalog";
import { yen } from "@/lib/format";
import { generatePlans, regeneratePlan, replaceRecommendedItem, toggleLock } from "@/lib/recommendation";
import { readDraft, readPlan, readPlans, savePlan, updatePlan, writePlans } from "@/lib/storage";
import { CoordinationPlan, PlanVariant } from "@/lib/types";

export default function PlanDetailPage() {
  const params = useParams<{ id: string }>();
  const [plan, setPlan] = useState<CoordinationPlan | undefined>();
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    const stored = readPlan(params.id);
    if (stored) {
      setPlan(stored);
      return;
    }

    const variant = params.id.split("-")[0] as PlanVariant;
    if (["saving", "balanced", "premium"].includes(variant)) {
      const fallback = generatePlans(readDraft()).find((item) => item.variant === variant);
      if (fallback) {
        const restored = { ...fallback, id: params.id };
        writePlans([restored, ...readPlans()]);
        setPlan(restored);
      }
    }
  }, [params.id]);

  const lockedCount = useMemo(
    () => plan?.recommendedItems.filter((item) => item.locked).length ?? 0,
    [plan],
  );

  function commit(next: CoordinationPlan) {
    setPlan(next);
    updatePlan(next);
  }

  if (!plan) {
    return (
      <AppShell>
        <PageSection>
          <EmptyState
            title="提案が見つかりません"
            body="localStorageに対象の提案がありません。もう一度生成してください。"
            action={<ButtonLink href="/upload">写真をアップロード</ButtonLink>}
          />
        </PageSection>
      </AppShell>
    );
  }

  return (
    <AppShell>
      <PageSection>
        <Link href="/results" className="inline-flex items-center gap-2 text-sm font-semibold text-neutral-600 hover:text-ink">
          <ArrowLeft size={16} />
          結果一覧へ戻る
        </Link>
        <div className="mt-6 grid gap-8 lg:grid-cols-[1.05fr_0.95fr]">
          <div>
            <div className="overflow-hidden rounded-[34px] border border-line bg-white shadow-sm">
              <div className="grid md:grid-cols-2">
                <ImageBlock label="元の部屋写真" src={plan.originalPhoto} />
                <ImageBlock label="生成効果図 placeholder" src={plan.generatedImage} />
              </div>
            </div>
            <div className="mt-6 rounded-[28px] border border-line bg-white p-6">
              <div className="flex flex-wrap gap-2">
                <StatusPill tone="dark">{plan.title}</StatusPill>
                <StatusPill>{styleLabels[plan.style]}</StatusPill>
                <StatusPill>{budgetLabels[plan.budget]}</StatusPill>
                <StatusPill>{goalLabels[plan.goal]}</StatusPill>
              </div>
              <h1 className="mt-5 text-4xl font-semibold text-ink">{yen(plan.totalPrice)}</h1>
              <p className="mt-4 text-sm leading-7 text-neutral-600">{plan.reason}</p>
              <div className="mt-6 grid gap-3 sm:grid-cols-3">
                <Metric label="既存家具" value={`${plan.preservedCategories.length}点`} />
                <Metric label="AIおすすめ" value={`${plan.recommendedItems.length}点`} />
                <Metric label="固定中" value={`${lockedCount}点`} />
              </div>
              <div className="mt-6 flex flex-wrap gap-3">
                <ActionButton
                  onClick={() => {
                    savePlan(plan);
                    setSaved(true);
                  }}
                >
                  <Save size={16} />
                  {saved ? "保存済み" : "保存する"}
                </ActionButton>
                <ActionButton variant="secondary" onClick={() => commit(regeneratePlan(plan))}>
                  <RefreshCw size={16} />
                  この条件で再提案する
                </ActionButton>
              </div>
            </div>
          </div>
          <aside className="space-y-5">
            <section className="rounded-[28px] border border-line bg-white p-6">
              <h2 className="text-xl font-semibold text-ink">被保留的现有家具</h2>
              <div className="mt-4 flex flex-wrap gap-2">
                {plan.preservedCategories.length ? (
                  plan.preservedCategories.map((category) => (
                    <StatusPill key={category} tone="green">
                      既存家具: {categoryLabels[category]}
                    </StatusPill>
                  ))
                ) : (
                  <p className="text-sm text-neutral-500">既存家具の固定はありません。</p>
                )}
              </div>
            </section>
            <section>
              <div className="mb-4 flex items-end justify-between gap-4">
                <div>
                  <h2 className="text-xl font-semibold text-ink">SKU 清单</h2>
                  <p className="mt-1 text-sm text-neutral-500">固定したSKUは再提案でも保持されます。</p>
                </div>
              </div>
              <div className="space-y-4">
                {plan.recommendedItems.map((item) => (
                  <FurnitureCard
                    key={item.id}
                    item={item}
                    onToggleLock={() => commit(toggleLock(plan, item.id))}
                    onReplace={() => commit(replaceRecommendedItem(plan, item.id))}
                  />
                ))}
              </div>
            </section>
          </aside>
        </div>
      </PageSection>
    </AppShell>
  );
}

function ImageBlock({ label, src }: { label: string; src?: string }) {
  return (
    <div className="relative aspect-[4/3] bg-warm">
      {src ? (
        <img src={src} alt={label} className="h-full w-full object-cover" />
      ) : (
        <div className="flex h-full items-center justify-center p-8 text-center text-sm text-neutral-500">
          写真がありません
        </div>
      )}
      <div className="absolute left-4 top-4 rounded-full bg-white/90 px-3 py-1 text-xs font-semibold text-ink">
        {label}
      </div>
    </div>
  );
}

function Metric({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-[20px] bg-warm p-4">
      <p className="text-xs font-semibold text-neutral-500">{label}</p>
      <p className="mt-1 text-xl font-semibold text-ink">{value}</p>
    </div>
  );
}
