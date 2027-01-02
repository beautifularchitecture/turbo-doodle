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
import { AdminWebsite } from "@/components/AdminWebsite";
import type { Part } from "@/lib/plan";
import { useShop } from "@/lib/shop";

const TABS = ["overview", "products", "orders", "messages", "festivals", "reviews", "offers", "inventory", "stocktake", "shipments", "sales", "accounts", "prices", "help", "settings", "text"] as const;
const GROUPS = [["Shop", TABS.slice(1, 7)], ["Business", TABS.slice(7, 14)], ["Website", TABS.slice(14)]] as const;
const isBusiness = (tab: Part) => tab === "overview" || (TABS.slice(7, 14) as readonly Part[]).includes(tab);

export function AdminView() {
  const shop = useShop();
  const [tab, setTab] = useState<Part>("overview");
  // Kept once opened, so that looking at another part does not lose what was typed.
  const [website, setWebsite] = useState<"settings" | "text" | null>(null);
  if (!shop) return <p role="status">One moment…</p>;
  if (!shop.admin) {
    return (
      <p>
        {shop.user ? `${shop.user.email} cannot open this page.` : "This page is for the people who run the shop."}{" "}
        <Link href="/account/">{shop.user ? "Your account" : "Sign in"}</Link>
      </p>
    );
  }
  const show = (next: Part) => {
    setTab(next);
    window.scrollTo({ top: 0, behavior: "instant" });
  };
  const button = (name: Part) => <button key={name} type="button" className="pill" aria-pressed={tab === name} onClick={() => { setTab(name); if (name === "settings" || name === "text") setWebsite(name); }}>{name[0].toUpperCase() + name.slice(1)}</button>;
  return (
    <>
      <nav className="admin-nav" aria-label="Shop admin">
        {button("overview")}
        {GROUPS.map(([group, tabs]) => <div key={group} role="group" aria-label={group}><span className="small" aria-hidden="true">{group}</span>{tabs.map(button)}</div>)}
      </nav>
      {tab === "products" && <AdminProducts />}
      {tab === "orders" && <AdminOrders canRefund={shop.payment} />}
      {tab === "messages" && <AdminMessages />}
      {tab === "festivals" && <AdminFestivals />}
      {tab === "reviews" && <AdminReviews />}
      {tab === "offers" && <AdminOffers />}
      {website && <div hidden={tab !== website}><AdminWebsite part={website} /></div>}
      {isBusiness(tab) && <AdminMoney part={tab} onPart={show} />}
    </>
  );
}
