import type { Metadata } from "next";
import Link from "next/link";
import { PageTop } from "@/components/PageTop";
import { Line, Paragraphs, Steps } from "@/components/Words";
import { nameNote, site } from "@/lib/site";

export const metadata: Metadata = {
  title: "About",
  description: "A small Sydney business with one goal: premium, one-off pieces, checked by AI and by people before we offer them.",
};

export default function Page() {
  return (
    <>
      <PageTop>
        <div className="page-title gutter">
          <Line k="about.title" as="h1" />
          <Line k="about.lead" className="lead" />
        </div>
      </PageTop>
      <div className="reading gutter">
        {nameNote(site) && <p className="name-note" data-setting="note">{nameNote(site)}</p>}
        <Paragraphs k="about.story" />
        <Line k="about.checks" as="h2" />
        <Line k="about.checksText" />
        <Steps k="about.steps" className="checks" />
        <Line k="about.promise" as="h2" />
        <Line k="about.promiseText" />
        <p><Link href="/shop/" className="button">Shop the collection</Link></p>
      </div>
    </>
  );
}
