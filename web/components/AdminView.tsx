"use client";

import Link from "next/link";
import { useState } from "react";
import { AdminFestivals } from "@/components/AdminFestivals";
import { AdminMessages } from "@/components/AdminMessages";
import { AdminMoney } from "@/components/AdminMoney";
import { AdminOffers } from "@/components/AdminOffers";
import { AdminOrders } from "@/components/AdminOrders";
import { AdminProducts } from "@/components/AdminProducts";
import { AdminReviews } from "@/components/AdminReviews";
import { useShop } from "@/lib/shop";

const TABS = ["products", "orders", "messages", "festivals", "reviews", "offers", "money"] as const;

export function AdminView() {
  const shop = useShop();
  const [tab, setTab] = useState<(typeof TABS)[number]>("products");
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
        {TABS.map((name) => (
          <button key={name} type="button" className="pill" aria-pressed={tab === name} onClick={() => setTab(name)}>{name[0].toUpperCase() + name.slice(1)}</button>
        ))}
      </div>
      {tab === "products" && <AdminProducts />}
      {tab === "orders" && <AdminOrders canRefund={shop.payment} />}
      {tab === "messages" && <AdminMessages />}
      {tab === "festivals" && <AdminFestivals />}
      {tab === "reviews" && <AdminReviews />}
      {tab === "offers" && <AdminOffers />}
      {tab === "money" && <AdminMoney />}
    </>
  );
}
