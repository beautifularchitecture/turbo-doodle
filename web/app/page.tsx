import Image from "next/image";
import Link from "next/link";
import { ProductCard } from "@/components/ProductCard";
import hero from "@/images/hero.jpg";
import trueSize from "@/images/jhumka-true-size.jpg";
import kasavuBorder from "@/images/kasavu-border.jpg";
import kasavuWide from "@/images/kasavu-wide.jpg";
import kurtaSet from "@/images/kurta-set.jpg";
import pearls from "@/images/pearls.jpg";
import setMundu from "@/images/set-mundu.jpg";
import sling from "@/images/sling.jpg";
import { categories, getProduct } from "@/lib/products";

const categoryPhotos = {
  jewellery: { src: pearls, alt: "String of pearl-look beads on pale fabric" },
  clothing: { src: kurtaSet, alt: "Green kurta worn with a bright scarf" },
  "festival-wear": { src: setMundu, alt: "Cream cloth with a printed border" },
  bags: { src: sling, alt: "Brown woven sling bag" },
};

const newArrivals = ["oval-pendant", "woven-jute-tote", "printed-t-shirt", "beaded-potli"].flatMap(
  (slug) => getProduct(slug) ?? [],
);

export default function Home() {
  return (
    <>
      <section className="hero gutter">
        <div className="hero-text">
          <h1>Beautiful things, quietly made in India</h1>
          <p>Jewellery, clothing, festival wear and bags, brought to Sydney in small batches.</p>
          <Link href="/shop/" className="button">Shop the collection</Link>
        </div>
        <div className="hero-photos">
          <Image
            src={hero}
            alt="Jhumka earring with a clear stone flower, blue enamel dome and pearl-look drops"
            className="photo hero-main"
            preload
          />
          <Image src={kasavuBorder} alt="Cream cloth with a gold border and painted flowers" className="photo hero-detail" />
        </div>
      </section>

      <section className="section gutter">
        <h2>Shop by collection</h2>
        <div className="collections">
          {categories.map((c) => (
            <Link key={c.slug} href={`/shop/${c.slug}/`}>
              <Image src={categoryPhotos[c.slug].src} alt={categoryPhotos[c.slug].alt} className="photo photo--collection" />
              <h3>{c.name}</h3>
            </Link>
          ))}
        </div>
      </section>

      <section className="festival">
        <Image src={kasavuWide} alt="Painted cloth with wide gold borders" className="photo" />
        <div className="festival-text">
          <h2>Celebrating together?</h2>
          <p>Matching pieces for families, clubs and associations. Tell us the event, the date and how many you need.</p>
          <Link href="/group-orders/" className="button button--secondary">Request a group quote</Link>
        </div>
      </section>

      <section className="section section--last gutter">
        <div className="section-head">
          <h2>New arrivals</h2>
          <Link href="/shop/" className="text-link">View all</Link>
        </div>
        <div className="grid grid--four">
          {newArrivals.map((p) => <ProductCard key={p.slug} product={p} />)}
        </div>
      </section>

      <section className="statement gutter">
        <div>
          <h2>Every piece measured. Every material named.</h2>
          <p>See the real size and what each piece is made of before you buy.</p>
          <Link href="/care/" className="text-link">Read the care guide</Link>
        </div>
        <div className="measured">
          <Image src={trueSize} alt="One jhumka earring beside a line showing its length" className="photo" />
          <div className="measure-line" aria-hidden="true" />
          <div className="measure">[00] mm<br />[0] g each</div>
        </div>
      </section>
    </>
  );
}
