"use client";

import { Lock, RefreshCw, Unlock } from "lucide-react";
import { categoryLabels } from "@/lib/catalog";
import { yen } from "@/lib/format";
import { RecommendedItem } from "@/lib/types";
import { ActionButton, StatusPill } from "./ui";

export function FurnitureCard({
  item,
  onToggleLock,
  onReplace,
}: {
  item: RecommendedItem;
  onToggleLock: () => void;
  onReplace: () => void;
}) {
  return (
    <div className="grid gap-4 rounded-[24px] border border-line bg-white p-4 sm:grid-cols-[132px_1fr]">
      <div className="aspect-square overflow-hidden rounded-[18px] bg-warm">
        <img src={item.sku.imageUrl} alt={item.sku.name} className="h-full w-full object-cover" />
      </div>
      <div className="min-w-0">
        <div className="mb-3 flex flex-wrap gap-2">
          <StatusPill tone="green">AIおすすめ</StatusPill>
          <StatusPill tone={item.locked ? "dark" : "soft"}>{item.locked ? "固定中" : "入れ替え可能"}</StatusPill>
        </div>
        <p className="text-sm font-semibold text-clay">{categoryLabels[item.sku.category]}</p>
        <h3 className="mt-1 text-lg font-semibold text-ink">{item.sku.name}</h3>
        <p className="mt-1 text-sm text-neutral-500">
          {item.sku.brand} / {item.sku.material} / {item.sku.color}
        </p>
        <p className="mt-3 text-xl font-semibold text-ink">{yen(item.sku.price)}</p>
        <div className="mt-4 flex flex-wrap gap-2">
          <ActionButton variant={item.locked ? "secondary" : "primary"} onClick={onToggleLock}>
            {item.locked ? <Unlock size={16} /> : <Lock size={16} />}
            {item.locked ? "固定を外す" : "この家具を残す"}
          </ActionButton>
          <ActionButton variant="secondary" onClick={onReplace} disabled={item.locked}>
            <RefreshCw size={16} />
            この家具を替える
          </ActionButton>
        </div>
      </div>
    </div>
  );
}
