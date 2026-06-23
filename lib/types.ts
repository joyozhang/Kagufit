export type FurnitureCategory =
  | "sofa"
  | "coffee_table"
  | "rug"
  | "lamp"
  | "tv_stand"
  | "storage"
  | "side_table"
  | "wall_art";

export type StyleKey = "natural" | "modern" | "japandi" | "hotel" | "nordic";
export type BudgetKey = "under150k" | "150to300k" | "300to500k" | "over500k";
export type GoalKey = "relax" | "family" | "work" | "premium";
export type PlanVariant = "saving" | "balanced" | "premium";

export type FurnitureSku = {
  id: string;
  name: string;
  brand: string;
  category: FurnitureCategory;
  price: number;
  styles: StyleKey[];
  tier: "low" | "mid" | "high";
  material: string;
  color: string;
  imageUrl: string;
  purchaseUrl: string;
};

export type DraftState = {
  uploadedPhoto?: string;
  preservedCategories: FurnitureCategory[];
  style?: StyleKey;
  budget?: BudgetKey;
  goal?: GoalKey;
  templateId?: string;
};

export type RecommendedItem = {
  id: string;
  sku: FurnitureSku;
  locked: boolean;
  replaceable: boolean;
};

export type CoordinationPlan = {
  id: string;
  variant: PlanVariant;
  title: string;
  subtitle: string;
  originalPhoto?: string;
  generatedImage: string;
  preservedCategories: FurnitureCategory[];
  recommendedItems: RecommendedItem[];
  totalPrice: number;
  style: StyleKey;
  budget: BudgetKey;
  goal: GoalKey;
  templateId?: string;
  reason: string;
  updatedAt: string;
};
