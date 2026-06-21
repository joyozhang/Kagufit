import Link from "next/link";
import { CoordinationPlan } from "@/lib/types";
import { budgetLabels, styleLabels } from "@/lib/catalog";
import { yen } from "@/lib/format";
import { StatusPill } from "./ui";

export function PlanCard({ plan }: { plan: CoordinationPlan }) {
  return (
    <Link
      href={`/plans/${plan.id}`}
      className="group overflow-hidden rounded-[30px] border border-line bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-soft"
    >
      <div className="aspect-[4/3] overflow-hidden bg-warm">
        <img
          src={plan.generatedImage}
          alt={plan.title}
          className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.03]"
        />
      </div>
      <div className="p-6">
        <div className="mb-4 flex flex-wrap gap-2">
          <StatusPill tone="dark">{plan.title}</StatusPill>
          <StatusPill>{styleLabels[plan.style]}</StatusPill>
          <StatusPill>{budgetLabels[plan.budget]}</StatusPill>
        </div>
        <h2 className="text-2xl font-semibold text-ink">{yen(plan.totalPrice)}</h2>
        <p className="mt-3 min-h-12 text-sm leading-6 text-neutral-600">{plan.subtitle}</p>
        <div className="mt-6 text-sm font-semibold text-clay">詳細を見る</div>
      </div>
    </Link>
  );
}
