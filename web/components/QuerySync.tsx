"use client";

import { useSearchParams } from "next/navigation";
import { useEffect } from "react";
import { queryChanged } from "@/lib/query";

/** Tells the shop when a link or search changes the part of the address after "?". */
export function QuerySync() {
  const params = useSearchParams();
  useEffect(queryChanged, [params]);
  return null;
}
