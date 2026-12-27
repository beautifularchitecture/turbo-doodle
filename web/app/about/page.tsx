import type { Metadata } from "next";

export const metadata: Metadata = { title: "About" };

export default function Page() {
  return (
    <div className="reading gutter">
      <h1>About us</h1>
      <p className="lead">We are a small Sydney business offering jewellery, clothing, festival wear and bags.</p>
      <p className="name-note">Akriti (<span lang="sa-Latn">Ākṛti</span>, say AA-kri-ti) means “form”.</p>
      <p>[Your story: who you are, who you work with, and how you choose each piece.]</p>
    </div>
  );
}
