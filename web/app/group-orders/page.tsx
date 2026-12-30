import type { Metadata } from "next";
import { site } from "@/lib/site";
import { MessageForm } from "@/components/MessageForm";
import { PageTop } from "@/components/PageTop";

export const metadata: Metadata = { title: "Group orders" };

export default function Page() {
  return (
    <>
      <PageTop>
        <div className="page-title gutter">
          <h1>Celebrate as one</h1>
          <p className="lead">
            Matching jewellery, festival wear, T-shirts and custom bags for families, clubs and associations, arranged with care from first idea to the day itself.
          </p>
        </div>
      </PageTop>
      <div className="reading gutter">
        <h2>How it works</h2>
        <ol>
          <li>Tell us the event, quantity and date.</li>
          <li>Approve a sample and quote.</li>
          <li>Pay the deposit, then we order.</li>
        </ol>
        <h2>Request a group quote</h2>
        <p>Contact us at {site.contact} with:</p>
        <ul>
          <li>your group and event</li>
          <li>the product and quantity</li>
          <li>the date you need it</li>
          <li>your budget, and a photo if you have one</li>
        </ul>
        <MessageForm kind="group" />
      </div>
    </>
  );
}
