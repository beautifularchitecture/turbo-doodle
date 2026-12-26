import Image from "next/image";
import Link from "next/link";
import { HangingEarrings } from "@/components/HangingEarrings";
import { ProductCard } from "@/components/ProductCard";
import { SilkBackground } from "@/components/SilkBackground";
import baskets from "@/images/basket-bags-8356229.webp";
import saree from "@/images/brocade-saree-5439054.webp";
import earring from "@/images/earring-cutout-13595682.webp";
import skirt from "@/images/embroidered-skirt-6387638.webp";
import kurta from "@/images/kurta-set-20788490.webp";
import silverDrops from "@/images/silver-tone-drops-20850030.webp";
import { categories, getProduct } from "@/lib/products";

const categoryPhotos = {
  jewellery: { src: silverDrops, alt: "Silver-tone drop earrings with pearl-look beads" },
  clothing: { src: kurta, alt: "Cream kurta with a floral embroidered trim" },
  "festival-wear": { src: saree, alt: "Dark floral cloth with a red and green border" },
  bags: { src: baskets, alt: "Two natural woven basket bags" },
};

const newArrivals = [
  "gold-tone-jhumkas", "open-weave-tote", "white-t-shirt", "round-pendants", "beaded-potli",
  "embroidered-kurta-set", "patterned-handbag", "pearl-drop-earrings",
].flatMap((slug) => getProduct(slug) ?? []);

export default function Home() {
  return (
    <div className="home">
      <SilkBackground />
      <section className="hero gutter">
        <div className="hero-text">
          <h1>Beautiful things, quietly made in India</h1>
          <p>Jewellery, clothing, festival wear and bags, brought to Sydney in small batches.</p>
          <Link href="/shop/" className="button">Shop the collection</Link>
        </div>
        <HangingEarrings />
      </section>

      <section className="section gutter">
        <h2>Shop by collection</h2>
        <div className="collections">
          {categories.map((c) => (
            <Link key={c.slug} href={`/shop/${c.slug}/`} data-tilt className="rise">
              <div className="tilt">
                <Image src={categoryPhotos[c.slug].src} alt={categoryPhotos[c.slug].alt} className="photo photo--collection" />
              </div>
              <h3 className="glass">{c.name}</h3>
            </Link>
          ))}
        </div>
      </section>

      <section className="festival gutter">
        <Image src={skirt} alt="Orange skirt with a heavily embroidered border" className="photo" />
        <div className="festival-text glass">
          <h2>Celebrating together?</h2>
          <p>Matching pieces for families, clubs and associations. Tell us the event, the date and how many you need.</p>
          <Link href="/group-orders/" className="button">Request a group quote</Link>
        </div>
      </section>

      <section className="section">
        <div className="section-head gutter">
          <h2>New arrivals</h2>
          <Link href="/shop/" className="text-link">View all</Link>
        </div>
        <ul className="curve" aria-label="New arrivals">
          {newArrivals.map((p) => <li key={p.slug}><ProductCard product={p} /></li>)}
        </ul>
      </section>

      <section className="section section--last gutter">
        <div className="statement glass" data-tilt>
          <div>
            <h2>Every piece measured. Every material named.</h2>
            <p>See the real size and what each piece is made of before you buy.</p>
            <Link href="/care/" className="text-link">Read the care guide</Link>
          </div>
          <div className="measured">
            <Image src={earring} alt="One earring beside a line showing its length" />
            <div className="measure-line" aria-hidden="true" />
            <div className="measure">[00] mm<br />[0] g each</div>
          </div>
        </div>
      </section>
    </div>
  );
}
