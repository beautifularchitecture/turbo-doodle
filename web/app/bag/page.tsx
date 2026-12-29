import type { Metadata } from "next";
import { BagView } from "@/components/BagView";
import { PageTop } from "@/components/PageTop";

export const metadata: Metadata = { title: "Your bag" };

export default function Page() {
  return (
    <>
      <PageTop>
        <div className="page-title gutter">
          <h1>Your bag</h1>
        </div>
      </PageTop>
      <div className="reading gutter">
        <BagView />
      </div>
    </>
  );
}
