import type { Metadata } from "next";
import { BagView } from "@/components/BagView";

export const metadata: Metadata = { title: "Your bag" };

export default function Page() {
  return (
    <div className="reading gutter">
      <h1>Your bag</h1>
      <BagView />
    </div>
  );
}
