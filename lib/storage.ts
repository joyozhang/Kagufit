"use client";

import { CoordinationPlan, DraftState } from "./types";

const draftKey = "kagufit:draft";
const plansKey = "kagufit:plans";
const savedKey = "kagufit:saved";

const defaultDraft: DraftState = {
  preservedCategories: [],
};

export function readDraft(): DraftState {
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
