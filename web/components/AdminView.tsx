"use client";

import Link from "next/link";
import { useState } from "react";
import { AdminMessages } from "@/components/AdminMessages";
import { AdminOrders } from "@/components/AdminOrders";
import { AdminProducts } from "@/components/AdminProducts";
import { useShop } from "@/lib/shop";

export function AdminView() {
  const shop = useShop();
  const [tab, setTab] = useState<"products" | "orders" | "messages">("products");
  if (!shop) return <p role="status">One moment…</p>;
  if (!shop.admin) {
    return (
      <p>
        {shop.user ? `${shop.user.email} cannot open this page.` : "This page is for the people who run the shop."}{" "}
        <Link href="/account/">{shop.user ? "Your account" : "Sign in"}</Link>
      </p>
    );
  }
  return (
    <>
      <div className="admin-tabs">
        {(["products", "orders", "messages"] as const).map((name) => (
          <button key={name} type="button" className="pill" aria-pressed={tab === name} onClick={() => setTab(name)}>{name[0].toUpperCase() + name.slice(1)}</button>
        ))}
      </div>
      {tab === "products" && <AdminProducts />}
      {tab === "orders" && <AdminOrders canRefund={shop.payment} />}
      {tab === "messages" && <AdminMessages />}
    </>
  );
}
