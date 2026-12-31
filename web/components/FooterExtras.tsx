"use client";

import Link from "next/link";
import { useFestivals } from "@/lib/festivals";

/** Any festival showing now, which opens and closes by itself, and gift cards. */
export function FooterExtras() {
  return (
    <>
      {(useFestivals() ?? []).map((f) => <Link key={f.slug} href={`/festival/?name=${f.slug}`}>{f.name}</Link>)}
      <Link href="/gift-cards/">Gift cards</Link>
    </>
  );
}
