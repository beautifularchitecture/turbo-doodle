import type { Metadata } from "next";
import { FavouritesView } from "@/components/FavouritesView";
import { PageTop } from "@/components/PageTop";

export const metadata: Metadata = { title: "Saved pieces" };

export default function Page() {
  return (
    <>
      <PageTop><div className="page-title gutter"><h1>Saved pieces</h1></div></PageTop>
      <div className="saved gutter"><FavouritesView /></div>
    </>
  );
}
