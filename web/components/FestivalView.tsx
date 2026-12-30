"use client";

import Image from "next/image";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { PageTop } from "@/components/PageTop";
import { ProductCard } from "@/components/ProductCard";
import { type Festival, useFestivals } from "@/lib/festivals";
import { niceDay, today } from "@/lib/order";
import { getProduct } from "@/lib/products";

const piecesOf = (festival: Festival) => festival.pieces.flatMap((slug) => getProduct(slug) ?? []);

export function FestivalPhoto({ festival }: { festival: Festival }) {
  const [first] = piecesOf(festival);
  // A plain img: the picture comes from our database, so its size is not known when the site is built.
  // eslint-disable-next-line @next/next/no-img-element
  if (festival.photo) return <img src={`/api/festivals/${festival.slug}`} alt={festival.photoAlt} className="photo" />;
  return first ? <Image src={first.photo.large} alt={first.photo.alt} className="photo" /> : null;
}

/** Shown only until that day has passed. */
export function LastDay({ festival }: { festival: Festival }) {
  return festival.orderBy && festival.orderBy >= today()
    ? <p className="small festival-last">Last day to order: {niceDay(festival.orderBy)}</p> : null;
}

/** On the homepage, while a festival is on. */
export function FestivalBand() {
  const [festival] = useFestivals() ?? [];
  if (!festival) return null;
  return (
    <section className="section gutter festival-band">
      <div className="festival-band-photo"><FestivalPhoto festival={festival} /></div>
      <div>
        <h2>{festival.name}</h2>
        <p>{festival.intro}</p>
        <LastDay festival={festival} />
        <Link href={`/festival/?name=${festival.slug}`} className="button">See the {festival.name} edit</Link>
      </div>
    </section>
  );
}

export function FestivalView() {
  const name = useSearchParams().get("name");
  const all = useFestivals();
  const festival = all?.find((f) => f.slug === name) ?? (name ? undefined : all?.[0]);
  if (!festival) {
    return (
      <>
        <PageTop><div className="page-title gutter"><h1>Festival edit</h1></div></PageTop>
        <div className="reading gutter"><p role="status">{all ? <>This festival page is closed for now. <Link href="/shop/">Shop the collection</Link></> : "One moment…"}</p></div>
      </>
    );
  }
  return (
    <>
      <PageTop><div className="page-title gutter"><h1>{festival.name}</h1><p>{festival.intro}</p></div></PageTop>
      <div className="saved gutter">
        <LastDay festival={festival} />
        <div className="grid grid--four">{piecesOf(festival).map((p) => <ProductCard key={p.slug} product={p} />)}</div>
        <p className="festival-group">Ordering for a family or group? <Link href="/group-orders/">Ask about a group order</Link></p>
      </div>
    </>
  );
}
