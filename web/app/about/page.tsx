import type { Metadata } from "next";
import Link from "next/link";
import { PageTop } from "@/components/PageTop";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "About",
  description: "A small Sydney business with one goal: premium, one-off pieces, checked by AI and by people before we offer them.",
};

const checks: [title: string, text: string][] = [
  ["It has to move us", "We look for character first: a detail, a colour or a shape we have not seen before. If a piece does not make us look twice, we leave it behind."],
  ["AI looks for what we could miss", "We use AI to compare photos, measurements, materials and descriptions, and to question anything that is missing or does not add up."],
  ["People have the final say", "Then it goes into human hands. We and the experts who help us look closely at the finish, the stitching, the stones and the clasps, and at how it feels to wear or carry."],
  ["One last question", "Would we be proud to give this to someone we love? Only a yes earns a place in our collection."],
];

export default function Page() {
  return (
    <>
      <PageTop>
        <div className="page-title gutter">
          <h1>About us</h1>
          <p className="lead">
            We are a small Sydney business with one goal: to offer premium, one-off pieces that you will be proud to wear, carry and give.
          </p>
        </div>
      </PageTop>
      <div className="reading gutter">
        <p className="name-note">{site.name} (<span lang="sa-Latn">{site.spelling}</span>, say {site.say}) means “{site.meaning}”.</p>
        <p>
          We are a group of deeply passionate people. We love the curve of an earring, the fall of a saree and the story behind a
          pattern, and we can talk about them for hours. That love makes us hard to please.
        </p>
        <p>
          So we choose jewellery, clothing, festival wear and bags one piece at a time. We would rather offer you a few things we
          believe in than many that we do not.
        </p>
        <h2>How a piece earns its place</h2>
        <p>Beautiful is only the beginning. Every piece must pass each of these steps before we consider it worth selling.</p>
        <ol className="checks">
          {checks.map(([title, text]) => (
            <li key={title}><h3>{title}</h3><p>{text}</p></li>
          ))}
        </ol>
        <h2>Our promise</h2>
        <p>
          We tell you what a piece is made of, how big it is and how to care for it, in plain words. If we have not tested
          something, we say so.
        </p>
        <p><Link href="/shop/" className="button">Shop the collection</Link></p>
      </div>
    </>
  );
}
