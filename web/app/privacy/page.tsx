import type { Metadata } from "next";
import Link from "next/link";
import { PageTop } from "@/components/PageTop";
import { ordersOpen, site } from "@/lib/site";

export const metadata: Metadata = { title: "Privacy" };

export default function Page() {
  return (
    <>
      <PageTop>
        <div className="page-title gutter">
          <h1>Privacy</h1>
        </div>
      </PageTop>
      <div className="reading gutter">
        <p className="lead">We collect as little as we can. You can browse the whole shop without telling us who you are.</p>
        <h2 id="stylist">Akriti, the AI stylist</h2>
        <ul>
          <li>We do not store your chat, and we do not use it for anything except replying to you.</li>
          <li>Akriti is an AI, not a person, and her portrait was made with AI. She can make mistakes, so check the details on the product page.</li>
          <li>When you send a message, it and the last few messages in the chat go to Cloudflare, the company that hosts this website and runs the AI model. Cloudflare may process them outside Australia.</li>
          <li><a href="https://developers.cloudflare.com/workers-ai/platform/data-usage/">Cloudflare says</a> it does not keep them after replying, or use them to train AI models.</li>
          <li>Your internet address is used for a short time to limit how many messages can be sent each minute.</li>
          <li>The chat stays in your browser tab until you choose “Clear chat” or close the tab.</li>
          <li>Please do not type names, addresses, health details or payment details into the chat.</li>
        </ul>
        <h2>Your cart</h2>
        <p>Your cart is saved in your own browser, not with us. Remove the items, or clear your browser’s data, to delete it.</p>
        <h2>Orders</h2>
        <p>{ordersOpen ? "[What happens to order details]" : "Orders are not open yet, so we do not ask for your name, contact details or payment."}</p>
        <h2>Hosting</h2>
        <p>Like most websites, this one is delivered by a hosting company, Cloudflare. It handles technical details such as your internet address to show you the pages and keep the site safe. We do not use advertising or tracking cookies.</p>
        <h2>Questions</h2>
        <p>Contact us at {site.contact}. See also <Link href="/help/">Help</Link>.</p>
        <p className="small">Last changed 30 December 2026.</p>
      </div>
    </>
  );
}
