import type { Metadata } from "next";
import { site } from "@/lib/site";
import { MessageForm } from "@/components/MessageForm";
import { PageTop } from "@/components/PageTop";

export const metadata: Metadata = { title: "Help" };

export default function Page() {
  return (
    <>
      <PageTop>
        <div className="page-title gutter">
          <h1>Help</h1>
        </div>
      </PageTop>
      <div className="reading gutter">
        <h2 id="sizes">Size guide</h2>
        <p>Each product page shows its measurements. [Size chart for clothing and bangles]</p>
        <h2 id="delivery">Delivery</h2>
        <p>[Delivery cost, areas and timing]</p>
        <h2 id="returns">Returns</h2>
        <p>
          <strong>Faulty, unsafe or not as described:</strong> contact us at {site.contact} with your order number and a
          photo. You have rights to a remedy under the Australian Consumer Law, and nothing on this page limits those
          rights.
        </p>
        <p><strong>Change of mind:</strong> [your policy]</p>
        <h2 id="contact">Contact</h2>
        <p>{site.contact}</p>
        <MessageForm kind="question" />
      </div>
    </>
  );
}
