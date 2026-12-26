import Link from "next/link";

export default function NotFound() {
  return (
    <div className="reading gutter">
      <h1>We can&rsquo;t find that page</h1>
      <p>It may have moved or sold out. <Link href="/shop/">Shop the collection</Link></p>
    </div>
  );
}
