"use client";

import Link from "next/link";
import { ProductCard } from "@/components/ProductCard";
import { useFavourites } from "@/lib/favourites";
import { getProduct } from "@/lib/products";

export function FavouritesView() {
  const pieces = useFavourites().flatMap((slug) => getProduct(slug) ?? []);
  if (!pieces.length) return <p>Nothing saved yet. Choose “Save for later” on a piece you like. <Link href="/shop/">Shop the collection</Link></p>;
  return <div className="grid grid--four">{pieces.map((p) => <ProductCard key={p.slug} product={p} />)}</div>;
}
