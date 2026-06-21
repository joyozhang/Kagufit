"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { AppShell, PageSection, StepHeader, ActionButton } from "@/components/ui";
import { budgetLabels, goalLabels, styleLabels } from "@/lib/catalog";
import { readDraft, writeDraft } from "@/lib/storage";
import { BudgetKey, GoalKey, StyleKey } from "@/lib/types";

const styles = Object.keys(styleLabels) as StyleKey[];
const budgets = Object.keys(budgetLabels) as BudgetKey[];
const goals = Object.keys(goalLabels) as GoalKey[];

export default function ConfigurePage() {
  const router = useRouter();
  const [style, setStyle] = useState<StyleKey>("japandi");
  const [budget, setBudget] = useState<BudgetKey>("300to500k");
  const [goal, setGoal] = useState<GoalKey>("relax");

  useEffect(() => {
    const draft = readDraft();
    if (draft.style) setStyle(draft.style);
    if (draft.budget) setBudget(draft.budget);
    if (draft.goal) setGoal(draft.goal);
  }, []);

  function submit() {
    writeDraft({ style, budget, goal });
    router.push("/generating");
  }

  return (
    <AppShell>
      <PageSection>
        <StepHeader
          eyebrow="Step 3"
          title="スタイルと予算を選ぶ"
          description="MVPではルールベースでSKUを選定します。後からAI分析やEC APIに置き換えられるよう、条件を明確に保存します。"
        />
        <div className="mt-10 grid gap-8 lg:grid-cols-3">
          <OptionGroup title="好きなスタイル" items={styles} value={style} labels={styleLabels} onChange={setStyle} />
          <OptionGroup title="予算範囲" items={budgets} value={budget} labels={budgetLabels} onChange={setBudget} />
          <OptionGroup title="搭配目标" items={goals} value={goal} labels={goalLabels} onChange={setGoal} />
        </div>
        <div className="mt-8 flex justify-between gap-3">
          <ActionButton variant="secondary" onClick={() => router.push("/preserve")}>
            戻る
          </ActionButton>
          <ActionButton onClick={submit}>コーディネートを生成</ActionButton>
        </div>
      </PageSection>
    </AppShell>
  );
}

function OptionGroup<T extends string>({
  title,
  items,
  value,
  labels,
  onChange,
}: {
  title: string;
  items: T[];
  value: T;
  labels: Record<T, string>;
  onChange: (value: T) => void;
}) {
  return (
    <div className="rounded-[30px] border border-line bg-white p-5">
      <h2 className="px-2 text-lg font-semibold text-ink">{title}</h2>
      <div className="mt-4 grid gap-2">
        {items.map((item) => (
          <button
            key={item}
            onClick={() => onChange(item)}
            className={`focus-ring rounded-[18px] px-4 py-4 text-left text-sm font-semibold transition ${
              value === item ? "bg-ink text-white" : "bg-warm text-neutral-700 hover:bg-[#eee6dc]"
            }`}
          >
            {labels[item]}
          </button>
        ))}
      </div>
    </div>
  );
}
