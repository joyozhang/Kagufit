"use client";

import { useEffect } from "react";
import { ensureTransientSessionStateReset } from "@/lib/storage";

export function SessionStateReset() {
  useEffect(() => {
    ensureTransientSessionStateReset();
  }, []);

  return null;
}
