"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { sectionsIn } from "@/lib/products";

export function ShopMenu() {
  const path = usePathname();
  const menu = useRef<HTMLDivElement>(null);
  const close = () => menu.current?.hidePopover?.();
  useEffect(close, [path]);
  return (
    <>
      <button type="button" className="menu-button" popoverTarget="shop-menu" aria-current={path.startsWith("/shop/") ? "page" : undefined}>
        Shop
      </button>
      <div ref={menu} id="shop-menu" popover="auto" className="drop shop-menu" onClick={(e) => (e.target as Element).closest("a") && close()}>
        <nav aria-label="Shop">
          <Link href="/shop/" className="text-link">View everything</Link>
          <div className="shop-menu-columns">
            {sectionsIn("").map((collection) => (
              <div key={collection.path}>
                <Link href={`/shop/${collection.path}/`} className="shop-menu-title">{collection.name}</Link>
                {sectionsIn(collection.path).map((type) => (
                  <Link key={type.path} href={`/shop/${type.path}/`}>{type.name}</Link>
                ))}
              </div>
            ))}
          </div>
        </nav>
      </div>
    </>
  );
}
