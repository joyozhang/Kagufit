"use client";

import { CoordinationPlan, DraftState } from "./types";

const draftKey = "kagufit:draft";
const plansKey = "kagufit:plans";
const savedKey = "kagufit:saved";
const resultStateKey = "kagufit:result-state";
const sessionResetKey = "harmonia:session-state-reset";
export const initialResultImageUrl = "/templates/hotel_relax_curved_sofa_001.png";
export const regeneratedResultImageUrl = "/generated-results/regenerated-001.png";

const defaultDraft: DraftState = {
  preservedCategories: [],
};

export function readDraft(): DraftState {
  ensureTransientSessionStateReset();
  return readJson<DraftState>(draftKey, defaultDraft);
}

export function writeDraft(patch: Partial<DraftState>) {
  const next = { ...readDraft(), ...patch };
  window.localStorage.setItem(draftKey, JSON.stringify(next));
  return next;
}

export function resetDraft() {
  window.localStorage.setItem(draftKey, JSON.stringify(defaultDraft));
}

export function clearTransientSessionState() {
  if (typeof window === "undefined") return;
  window.localStorage.removeItem(draftKey);
  window.localStorage.removeItem(plansKey);
  window.localStorage.removeItem(resultStateKey);
}

export function ensureTransientSessionStateReset() {
  if (typeof window === "undefined") return;
  if (window.sessionStorage.getItem(sessionResetKey)) return;

  clearTransientSessionState();
  window.sessionStorage.setItem(sessionResetKey, "done");
}

export function compactDraftPhoto() {
  const draft = readDraft();
  if (draft.uploadedPhoto && draft.uploadedPhoto.length > 300000) {
    const next = { ...draft, uploadedPhoto: undefined };
    window.localStorage.setItem(draftKey, JSON.stringify(next));
    return next;
  }
  return draft;
}

export function readPlans(): CoordinationPlan[] {
  ensureTransientSessionStateReset();
  return readJson<CoordinationPlan[]>(plansKey, []);
}

export function writePlans(plans: CoordinationPlan[]) {
  safeSetJson(plansKey, plans, plans.map(stripLargePhoto));
}

export function updatePlan(nextPlan: CoordinationPlan) {
  const plans = readPlans().map((plan) => (plan.id === nextPlan.id ? nextPlan : plan));
  writePlans(plans);
  const saved = readSavedPlans().map((plan) => (plan.id === nextPlan.id ? nextPlan : plan));
  window.localStorage.setItem(savedKey, JSON.stringify(saved));
}

export function readPlan(id: string): CoordinationPlan | undefined {
  return [...readPlans(), ...readSavedPlans()].find((plan) => plan.id === id);
}

export function readSavedPlans(): CoordinationPlan[] {
  return readJson<CoordinationPlan[]>(savedKey, []);
}

export function savePlan(plan: CoordinationPlan) {
  const saved = readSavedPlans();
  const next = [plan, ...saved.filter((item) => item.id !== plan.id)];
  safeSetJson(savedKey, next, next.map(stripLargePhoto));
}

export type ResultState = {
  selectedAlternatives: Record<string, string>;
  resultImageUrl?: string;
  resultImages?: ResultImage[];
  regeneratedAt?: string;
  pendingRegeneration?: boolean;
};

export type ResultImage = {
  id: string;
  url: string;
  label: string;
  generatedAt?: string;
};

const defaultResultState: ResultState = {
  selectedAlternatives: {},
  resultImageUrl: initialResultImageUrl,
  resultImages: [
    {
      id: "initial-result",
      url: initialResultImageUrl,
      label: "最初の提案",
    },
  ],
};

export function readResultState(): ResultState {
  ensureTransientSessionStateReset();
  return readJson<ResultState>(resultStateKey, defaultResultState);
}

export function writeResultState(patch: Partial<ResultState>) {
  const next = { ...readResultState(), ...patch };
  safeSetJson(resultStateKey, next, defaultResultState);
  return next;
}

export function getResultImageHistory(state = readResultState()): ResultImage[] {
  if (state.resultImages?.length) return state.resultImages;

  if (state.resultImageUrl && state.resultImageUrl !== initialResultImageUrl) {
    return [
      {
        id: `current-${state.regeneratedAt ?? "result"}`,
        url: state.resultImageUrl,
        label: "再生成案",
        generatedAt: state.regeneratedAt,
      },
      defaultResultState.resultImages![0],
    ];
  }

  return defaultResultState.resultImages!;
}

export function addGeneratedResult(imageUrl: string, generatedAt = new Date().toISOString()) {
  const current = readResultState();
  const resultImages = [
    {
      id: `generated-${Date.now()}`,
      url: `${imageUrl}?generated=${Date.now()}`,
      label: "新しい提案",
      generatedAt,
    },
    ...getResultImageHistory(current),
  ];

  return writeResultState({
    pendingRegeneration: false,
    regeneratedAt: generatedAt,
    resultImageUrl: resultImages[0].url,
    resultImages,
  });
}

export function selectFurnitureAlternative(furnitureId: string, imageUrl: string) {
  const current = readResultState();
  return writeResultState({
    selectedAlternatives: {
      ...current.selectedAlternatives,
      [furnitureId]: imageUrl,
    },
  });
}

function readJson<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback;
  try {
    const value = window.localStorage.getItem(key);
    return value ? (JSON.parse(value) as T) : fallback;
  } catch {
    return fallback;
  }
}

function safeSetJson<T>(key: string, value: T, fallback: T) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch (error) {
    if (error instanceof DOMException && error.name === "QuotaExceededError") {
      window.localStorage.removeItem(key);
      try {
        window.localStorage.setItem(key, JSON.stringify(fallback));
      } catch (fallbackError) {
        if (fallbackError instanceof DOMException && fallbackError.name === "QuotaExceededError") {
          window.localStorage.removeItem(savedKey);
          window.localStorage.setItem(key, JSON.stringify(fallback));
          return;
        }
        throw fallbackError;
      }
      return;
    }
    throw error;
  }
}

function stripLargePhoto(plan: CoordinationPlan): CoordinationPlan {
  return plan.originalPhoto && plan.originalPhoto.length > 300000
    ? { ...plan, originalPhoto: undefined }
    : plan;
}
