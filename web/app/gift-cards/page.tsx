import type { Metadata } from "next";
import { Suspense } from "react";
import { GiftCardForm } from "@/components/GiftCardForm";
import { PageTop } from "@/components/PageTop";
import { Line } from "@/components/Words";

export const metadata: Metadata = { title: "Gift cards" };

export default function Page() {
  return (
    <>
      <PageTop><div className="page-title gutter"><Line k="gift.title" as="h1" /><Line k="gift.lead" /></div></PageTop>
      <div className="reading gutter">
        <Suspense><GiftCardForm /></Suspense>
        <h2>How it works</h2>
        <ul>
          <li>We email the code to you, and you pass it on however you like.</li>
          <li>They type it in at checkout. Anything left over stays on the card for next time.</li>
          <li><strong>It does not expire,</strong> and there are no fees.</li>
          <li>It pays for pieces and delivery in our shop.</li>
          <li>Look after the code, because anyone who has it can use it. Lost it? Contact us.</li>
        </ul>
      </div>
    </>
  );
}
