"use client";

import Link from "next/link";
import { useFestivals } from "@/lib/festivals";
import { useShop } from "@/lib/shop";

/** Links to parts of the shop that open and close by themselves. */
export function FooterExtras() {
  const shop = useShop();
  return (
    <>
      {(useFestivals() ?? []).map((f) => <Link key={f.slug} href={`/festival/?name=${f.slug}`}>{f.name}</Link>)}
      {shop?.payment && <Link href="/gift-cards/">Gift cards</Link>}
    </>
  );
}
