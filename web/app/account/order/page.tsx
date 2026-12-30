import type { Metadata } from "next";
import { Suspense } from "react";
import { OrderView } from "@/components/OrderView";
import { PageTop } from "@/components/PageTop";

export const metadata: Metadata = { title: "Your order" };

export default function Page() {
  return (
    <>
      <PageTop><div className="page-title gutter"><h1>Your order</h1></div></PageTop>
      <div className="reading gutter"><Suspense><OrderView /></Suspense></div>
    </>
  );
}
