import type { Metadata } from "next";
import { Suspense } from "react";
import { OrderPaid } from "@/components/OrderPaid";
import { PageTop } from "@/components/PageTop";

export const metadata: Metadata = { title: "Thank you" };

export default function Page() {
  return (
    <>
      <PageTop><div className="page-title gutter"><h1>Thank you</h1></div></PageTop>
      <div className="reading gutter"><Suspense><OrderPaid /></Suspense></div>
    </>
  );
}
