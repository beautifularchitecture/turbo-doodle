import type { Metadata } from "next";
import { AccountView } from "@/components/AccountView";
import { PageTop } from "@/components/PageTop";

export const metadata: Metadata = { title: "Your account" };

export default function Page() {
  return (
    <>
      <PageTop><div className="page-title gutter"><h1>Your account</h1></div></PageTop>
      <div className="reading gutter"><AccountView /></div>
    </>
  );
}
