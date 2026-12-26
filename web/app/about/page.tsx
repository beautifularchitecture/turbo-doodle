import type { Metadata } from "next";

export const metadata: Metadata = { title: "About" };

export default function Page() {
  return (
    <div className="reading gutter">
      <h1>About us</h1>
      <p className="lead">We are a small Sydney business bringing jewellery, clothing, festival wear and bags from India.</p>
      <p>[Your story: who you are, who you work with in India, and how you choose each piece.]</p>
    </div>
  );
}
