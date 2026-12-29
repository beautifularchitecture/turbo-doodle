import Link from "next/link";
import { PageTop } from "@/components/PageTop";

export default function NotFound() {
  return (
    <>
      <PageTop>
        <div className="page-title gutter">
          <h1>We can&rsquo;t find that page</h1>
        </div>
      </PageTop>
      <div className="reading gutter">
        <p>It may have moved or sold out. <Link href="/shop/">Shop the collection</Link></p>
      </div>
    </>
  );
}
