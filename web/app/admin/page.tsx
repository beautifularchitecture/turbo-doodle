import type { Metadata } from "next";
import { AdminView } from "@/components/AdminView";
import { PageTop } from "@/components/PageTop";

export const metadata: Metadata = { title: "Shop admin", robots: { index: false, follow: false } };

export default function Page() {
  return (
    <>
      <PageTop><div className="page-title gutter"><h1>Shop admin</h1></div></PageTop>
      <div className="admin gutter"><AdminView /></div>
    </>
  );
}
