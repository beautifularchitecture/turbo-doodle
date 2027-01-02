import type { Metadata } from "next";
import { PageTop } from "@/components/PageTop";
import { Line, List, Paragraphs } from "@/components/Words";

export const metadata: Metadata = { title: "Care guide" };

export default function Page() {
  return (
    <>
      <PageTop>
        <div className="page-title gutter">
          <Line k="care.title" as="h1" />
          <Line k="care.lead" className="lead" />
        </div>
      </PageTop>
      <div className="reading gutter">
        <h2>Jewellery</h2>
        <List k="care.jewellery" />
        <p>Plated finishes wear over time, especially on rings and bangles.</p>

        <h2 id="skin">Skin sensitivity</h2>
        <ul>
          <li>Nickel is a common cause of jewellery allergy. A reaction can appear even if you have worn similar jewellery before.</li>
          <li>Check the base metal and earring post on each product page. They may be different materials.</li>
          <li>Unless a product page says &ldquo;nickel-free&rdquo;, please assume the piece may contain nickel.</li>
          <li>
            If you react, remove the piece and stop wearing it. See a pharmacist or doctor if the reaction is severe,
            spreading, blistered, looks infected or does not settle.
          </li>
          <li>Do not wear fashion earrings in a new or healing piercing.</li>
        </ul>

        <h2>Safety</h2>
        <p>
          Our jewellery is designed for adults and is not a toy. Keep it away from babies, young children and pets. Small
          parts can be a choking hazard.
        </p>

        <h2>Clothing, festival wear and bags</h2>
        <Paragraphs k="care.clothing" />
      </div>
    </>
  );
}
