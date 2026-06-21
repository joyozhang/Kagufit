import { budgets, categoryLabels, furnitureSkus, styleLabels, variantLabels } from "./catalog";
import {
  BudgetKey,
  CoordinationPlan,
  DraftState,
  FurnitureCategory,
  FurnitureSku,
  PlanVariant,
  RecommendedItem,
} from "./types";

const requiredCategories: FurnitureCategory[] = [
  "sofa",
  "coffee_table",
  "rug",
  "lamp",
  "tv_stand",
  "storage",
  "side_table",
  "wall_art",
];

const variantTier: Record<PlanVariant, FurnitureSku["tier"][]> = {
  saving: ["low", "mid", "high"],
  balanced: ["mid", "low", "high"],
  premium: ["high", "mid", "low"],
};

export function generateRoomImage(plan: Pick<CoordinationPlan, "variant" | "style">): string {
  const seed = `${plan.variant}-${plan.style}`;
  return `https://images.unsplash.com/photo-1600210492493-0946911123ea?auto=format&fit=crop&w=1400&q=80&sig=${seed}`;
}

export function generatePlans(draft: DraftState): CoordinationPlan[] {
  const style = draft.style ?? "japandi";
  const budget = draft.budget ?? "300to500k";
  const goal = draft.goal ?? "relax";
  const originalPhoto =
    draft.uploadedPhoto && draft.uploadedPhoto.length < 300000 ? draft.uploadedPhoto : undefined;

  return (["saving", "balanced", "premium"] as PlanVariant[]).map((variant) => {
    const items = recommendItems({
      style,
      budget,
      variant,
      preservedCategories: draft.preservedCategories,
      lockedItems: [],
    });
    const totalPrice = total(items);
    const id = `${variant}-${Date.now()}-${Math.random().toString(16).slice(2, 8)}`;
    return {
      id,
      variant,
      title: variantLabels[variant],
      subtitle: subtitleFor(variant, budget),
      originalPhoto,
      generatedImage: generateRoomImage({ variant, style }),
      preservedCategories: draft.preservedCategories,
      recommendedItems: items,
      totalPrice,
      style,
      budget,
      goal,
      reason: buildReason(variant, style, draft.preservedCategories, items),
      updatedAt: new Date().toISOString(),
    };
  });
}

export function regeneratePlan(plan: CoordinationPlan): CoordinationPlan {
  const lockedItems = plan.recommendedItems.filter((item) => item.locked);
  const nextItems = recommendItems({
    style: plan.style,
    budget: plan.budget,
    variant: plan.variant,
    preservedCategories: plan.preservedCategories,
    lockedItems,
    excludeSkuIds: plan.recommendedItems.filter((item) => !item.locked).map((item) => item.sku.id),
  });

  return {
    ...plan,
    recommendedItems: nextItems,
    totalPrice: total(nextItems),
    reason: buildReason(plan.variant, plan.style, plan.preservedCategories, nextItems),
    updatedAt: new Date().toISOString(),
  };
}

export function replaceRecommendedItem(plan: CoordinationPlan, itemId: string): CoordinationPlan {
  const target = plan.recommendedItems.find((item) => item.id === itemId);
  if (!target || target.locked || !target.replaceable) return plan;

  const replacement = pickSku({
    category: target.sku.category,
    style: plan.style,
    variant: plan.variant,
    budget: plan.budget,
    excludeSkuIds: plan.recommendedItems.map((item) => item.sku.id),
  });

  if (!replacement) return plan;

  const nextItems = plan.recommendedItems.map((item) =>
    item.id === itemId
      ? {
          ...item,
          sku: replacement,
        }
      : item,
  );

  return {
    ...plan,
    recommendedItems: nextItems,
    totalPrice: total(nextItems),
    updatedAt: new Date().toISOString(),
  };
}

export function toggleLock(plan: CoordinationPlan, itemId: string): CoordinationPlan {
  const nextItems = plan.recommendedItems.map((item) =>
    item.id === itemId ? { ...item, locked: !item.locked } : item,
  );
  return { ...plan, recommendedItems: nextItems, updatedAt: new Date().toISOString() };
}

function recommendItems(input: {
  style: CoordinationPlan["style"];
  budget: BudgetKey;
  variant: PlanVariant;
  preservedCategories: FurnitureCategory[];
  lockedItems: RecommendedItem[];
  excludeSkuIds?: string[];
}): RecommendedItem[] {
  const lockedCategories = new Set(input.lockedItems.map((item) => item.sku.category));
  const preserved = new Set(input.preservedCategories);
  const excluded = new Set(input.excludeSkuIds ?? []);
  const categories = requiredCategories.filter(
    (category) => !preserved.has(category) && !lockedCategories.has(category),
  );
  const unlocked = categories
    .map((category) =>
      pickSku({
        category,
        style: input.style,
        variant: input.variant,
        budget: input.budget,
        excludeSkuIds: Array.from(excluded),
      }),
    )
    .filter((sku): sku is FurnitureSku => Boolean(sku))
    .map((sku) => ({
      id: `${sku.category}-${sku.id}-${Math.random().toString(16).slice(2, 7)}`,
      sku,
      locked: false,
      replaceable: true,
    }));

  const merged = [...input.lockedItems, ...unlocked];
  return fitBudget(merged, input.budget, input.style, input.variant);
}

function pickSku(input: {
  category: FurnitureCategory;
  style: CoordinationPlan["style"];
  variant: PlanVariant;
  budget: BudgetKey;
  excludeSkuIds?: string[];
}): FurnitureSku | undefined {
  const excluded = new Set(input.excludeSkuIds ?? []);
  const candidates = furnitureSkus
    .filter((sku) => sku.category === input.category && !excluded.has(sku.id))
    .sort((a, b) => scoreSku(a, input.style, input.variant) - scoreSku(b, input.style, input.variant));

  return candidates[0] ?? furnitureSkus.find((sku) => sku.category === input.category);
}

function scoreSku(sku: FurnitureSku, style: CoordinationPlan["style"], variant: PlanVariant): number {
  const stylePenalty = sku.styles.includes(style) ? 0 : 12;
  const tierPenalty = variantTier[variant].indexOf(sku.tier);
  const priceBias = variant === "saving" ? sku.price / 100000 : variant === "premium" ? -sku.price / 100000 : 0;
  return stylePenalty + tierPenalty * 3 + priceBias;
}

function fitBudget(
  items: RecommendedItem[],
  budget: BudgetKey,
  style: CoordinationPlan["style"],
  variant: PlanVariant,
): RecommendedItem[] {
  const max = budgets[budget].max;
  if (total(items) <= max || budget === "over500k") return items;

  return items.map((item) => {
    if (item.locked) return item;
    const cheaper = furnitureSkus
      .filter((sku) => sku.category === item.sku.category && sku.price < item.sku.price)
      .sort((a, b) => scoreSku(a, style, variant) - scoreSku(b, style, variant))[0];
    return cheaper ? { ...item, sku: cheaper } : item;
  });
}

function total(items: RecommendedItem[]) {
  return items.reduce((sum, item) => sum + item.sku.price, 0);
}

function subtitleFor(variant: PlanVariant, budget: BudgetKey) {
  const copy: Record<PlanVariant, string> = {
    saving: "既存家具を活かしながら、必要な部分だけ整える提案です。",
    balanced: "価格と質感のバランスを取り、部屋全体の統一感を高めます。",
    premium: "素材感と余白を重視し、ホテルライクな印象を作ります。",
  };
  return `${copy[variant]} 目安予算: ${budget}`;
}

function buildReason(
  variant: PlanVariant,
  style: CoordinationPlan["style"],
  preservedCategories: FurnitureCategory[],
  items: RecommendedItem[],
) {
  const preservedText = preservedCategories.length
    ? `${preservedCategories.map((category) => categoryLabels[category]).join("・")}はそのまま活かします。`
    : "既存家具の制約が少ないため、全体のトーンを揃えやすい構成です。";
  const main = items
    .slice(0, 3)
    .map((item) => categoryLabels[item.sku.category])
    .join("・");
  return `${styleLabels[style]}の雰囲気に合わせて、${main}を中心に選定しました。${preservedText} ${variantLabels[variant]}として価格帯と質感のバランスを調整しています。`;
}
