import Image, { type StaticImageData } from "next/image";
import Link from "next/link";
import { FestivalBand } from "@/components/FestivalView";
import { HangingEarring } from "@/components/HangingEarring";
import { ProductCard } from "@/components/ProductCard";
import { SilkBackground } from "@/components/SilkBackground";
import baskets from "@/images/basket-bags-8356229.webp";
import saree from "@/images/brocade-saree-5439054.webp";
import earring from "@/images/earring-cutout-13595682.webp";
import skirt from "@/images/embroidered-skirt-6387638.webp";
import kurta from "@/images/kurta-set-20788490.webp";
import polos from "@/images/polo-shirts-38928670.webp";
import silverDrops from "@/images/silver-tone-drops-20850030.webp";
import { products, sectionsIn } from "@/lib/products";

const collectionPhotos: Record<string, { src: StaticImageData; alt: string }> = {
  jewellery: { src: silverDrops, alt: "Silver-tone drop earrings with pearl-look beads" },
  clothing: { src: kurta, alt: "Cream kurta with a floral embroidered trim" },
  "t-shirts": { src: polos, alt: "Polo shirts in many colours on wooden hangers" },
  "festival-wear": { src: saree, alt: "Dark floral cloth with a red and green border" },
  bags: { src: baskets, alt: "Two natural woven basket bags" },
};

export default function Home() {
  return (
    <div className="home">
      <SilkBackground />
      <section className="hero gutter">
        <div className="hero-text">
          <h1>Beautiful things, quietly made</h1>
          <p>Jewellery, clothing, festival wear and bags, chosen piece by piece for the days you want to remember.</p>
          <Link href="/shop/" className="button">Shop the collection</Link>
        </div>
        <HangingEarring />
      </section>

      <FestivalBand />

      <section className="section home-collections gutter">
        <h2>Our collections</h2>
        <div className="collections">
          {sectionsIn("").map((c) => (
            <Link key={c.slug} href={`/shop/${c.slug}/`} data-tilt className="rise">
              <div className="tilt">
                <Image src={collectionPhotos[c.slug].src} alt={collectionPhotos[c.slug].alt} className="photo photo--collection" />
              </div>
              <h3 className="glass">{c.name}</h3>
            </Link>
          ))}
        </div>
      </section>

      <section className="festival gutter">
        <Image src={skirt} alt="Orange skirt with a heavily embroidered border" className="photo" />
        <div className="festival-text glass">
          <h2>Celebrate as one</h2>
          <p>Matching pieces for families, clubs and associations, arranged with care. Tell us the event, the date and how many you need.</p>
          <Link href="/group-orders/" className="button">Request a group quote</Link>
        </div>
      </section>

      <div className="home-light">
        <section className="section">
          <div className="section-head gutter">
            <h2>Newly chosen</h2>
            <Link href="/shop/" className="text-link">View all</Link>
          </div>
          <ul className="curve" aria-label="Newly chosen">
            {products.filter((p) => p.isNew).map((p) => <li key={p.slug}><ProductCard product={p} /></li>)}
          </ul>
        </section>

        <section className="section section--last gutter">
          <div className="statement glass" data-tilt>
            <div>
              <h2>Beauty with nothing to hide</h2>
              <p>Every piece measured. Every material named. You will know exactly what you are choosing before it is yours.</p>
              <Link href="/care/" className="text-link">Read the care guide</Link>
            </div>
            <div className="measured">
              <Image src={earring} alt="One earring beside a line showing its length" />
              <div className="measure-line" aria-hidden="true" />
              <div className="measure">68 mm<br />14 g each</div>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
