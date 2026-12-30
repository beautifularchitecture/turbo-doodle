import type { Metadata } from "next";
import { BagView } from "@/components/BagView";
import { PageTop } from "@/components/PageTop";

export const metadata: Metadata = { title: "Your cart" };

export default function Page() {
  return (
    <>
      <PageTop>
        <div className="page-title gutter">
          <h1>Your cart</h1>
        </div>
      </PageTop>
      <div className="reading gutter">
        <BagView />
      </div>
    </>
  );
}
