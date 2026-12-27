import type { Metadata } from "next";
import { site } from "@/lib/site";

export const metadata: Metadata = { title: "About" };

export default function Page() {
  return (
    <div className="reading gutter">
      <h1>About us</h1>
      <p className="lead">We are a small Sydney business offering jewellery, clothing, festival wear and bags.</p>
      <h2>Where we are</h2>
      <p>Our team works from Sydney in Australia, and Kerala and Delhi in India.</p>
      <ul className="places">
        {site.places.flatMap((p) => p.cities).map((place) => <li key={place}>{place}</li>)}
      </ul>
      <h2>Our story</h2>
      <p>[Your story: who you are, who you work with, and how you choose each piece.]</p>
    </div>
  );
}
