import type { Metadata } from "next";
import { Suspense } from "react";
import { FestivalView } from "@/components/FestivalView";

export const metadata: Metadata = { title: "Festival edit" };

export default function Page() {
  return <Suspense><FestivalView /></Suspense>;
}
