import type { Metadata } from "next";
import Link from "next/link";
import { PageTop } from "@/components/PageTop";
import { site } from "@/lib/site";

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
        <h2 id="stylist">{site.stylistName}, the AI stylist</h2>
        <ul>
          <li>We do not store your chat, and we do not use it for anything except replying to you.</li>
          <li>{site.stylistName} is an AI, not a person, and her portrait was made with AI. She can make mistakes, so check the details on the product page.</li>
          <li>When you send a message, it and the last few messages in the chat go to Cloudflare, the company that hosts this website and runs the AI model. Cloudflare may process them outside Australia.</li>
          <li><a href="https://developers.cloudflare.com/workers-ai/platform/data-usage/">Cloudflare says</a> it does not keep them after replying, or use them to train AI models.</li>
          <li>Your internet address is used for a short time to limit how many messages can be sent each minute.</li>
          <li>The chat stays in your browser tab until you choose “Clear chat” or close the tab.</li>
          <li>Please do not type names, addresses, health details or payment details into the chat.</li>
        </ul>
        <h2>Your cart</h2>
        <p>Your cart is saved in your own browser, not with us, until you place an order. Remove the items, or clear your browser’s data, to delete it.</p>
        <h2>Saved pieces</h2>
        <p>Pieces you save for later are kept in your own browser, not with us. Choose “Saved” on the piece again to remove it.</p>
        <h2>Messages to us</h2>
        <p>If you use the contact or group order form, we save your name, email and message so we can answer you. We delete them within about a year. Please do not include payment or health details.</p>
        <h2>Accounts and orders</h2>
        <p>Accounts and orders are not open yet, so we do not hold any order details. When they open, this is what we will keep.</p>
        <ul>
          <li><strong>An account is optional.</strong> You can order as a guest.</li>
          <li><strong>If you sign in,</strong> we save your name and email, and the time, internet address and browser of each sign-in. With Google, Google shares your name, email and profile picture address with us. We never see your Google password.</li>
          <li><strong>Delivery details</strong> are saved to your account only if you choose “Save details”.</li>
          <li><strong>If you order,</strong> we save the items, your name, email, delivery address, and any phone number or note you give. We use them to deliver your order, answer you and give refunds, and add the tracking number when it is sent.</li>
          <li>We keep orders for five years, because tax rules ask us to. Guest orders appear in an account made later with the same email.</li>
          <li><strong>If you review a piece,</strong> everyone can see the name you choose, your stars and your words. Deleting your account deletes your reviews.</li>
          <li><strong>If you buy a gift card,</strong> we save your name and email, the amount and what is left on it. We cannot see the code after we send it.</li>
          <li>You can delete your account at any time on the <Link href="/account/">account page</Link>. That removes your sign-in, saved details and reviews.</li>
          <li>We never store passwords or card details, and we do not sell your details or send advertising.</li>
          <li><strong>If you pay online,</strong> you type your card details on a page run by Stripe, our payment company. We send Stripe your email, order number and what you are buying. <a href="https://stripe.com/au/privacy">Stripe’s privacy policy</a> covers what it does with them.</li>
          <li>Cloudflare stores these records and sends our emails for us. It may handle them outside Australia.</li>
          <li>To see, correct or ask about your details, contact us.</li>
        </ul>
        <h2>Hosting</h2>
        <p>Like most websites, this one is delivered by a hosting company, Cloudflare. It handles technical details such as your internet address to show you the pages and keep the site safe. We do not use advertising or tracking cookies. Signing in sets one cookie, which keeps you signed in.</p>
        <h2>Questions</h2>
        <p>Contact us at {site.contact}. See also <Link href="/help/">Help</Link>.</p>
        <p className="small">Last changed 31 December 2026.</p>
      </div>
    </>
  );
}
