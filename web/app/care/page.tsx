import type { Metadata } from "next";
import { PageTop } from "@/components/PageTop";

export const metadata: Metadata = { title: "Care guide" };

export default function Page() {
  return (
    <>
      <PageTop>
        <div className="page-title gutter">
          <h1>Care guide</h1>
          <p className="lead">A little care helps your pieces look good for longer.</p>
        </div>
      </PageTop>
      <div className="reading gutter">
        <h2>Jewellery</h2>
        <ul>
          <li>Put jewellery on last, after perfume, make-up, hairspray and sunscreen have dried.</li>
          <li>Wipe it with a soft, dry cloth after wearing.</li>
          <li>Store each piece in its own zip bag or soft pouch.</li>
          <li>Take it off before showering, swimming, exercising or sleeping.</li>
          <li>Do not use silver dip, toothpaste or bicarb on plated, oxidised or stone-set pieces.</li>
        </ul>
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
        <p>Follow the care label on each piece. [Care summary for each product type]</p>
      </div>
    </>
  );
}
