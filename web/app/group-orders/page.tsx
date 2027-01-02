import type { Metadata } from "next";
import { site } from "@/lib/site";
import { MessageForm } from "@/components/MessageForm";
import { PageTop } from "@/components/PageTop";
import { Line, List } from "@/components/Words";

export const metadata: Metadata = { title: "Group orders" };

export default function Page() {
  return (
    <>
      <PageTop>
        <div className="page-title gutter">
          <Line k="group.title" as="h1" />
          <Line k="group.lead" className="lead" />
        </div>
      </PageTop>
      <div className="reading gutter">
        <h2>How it works</h2>
        <List k="group.steps" as="ol" />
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
