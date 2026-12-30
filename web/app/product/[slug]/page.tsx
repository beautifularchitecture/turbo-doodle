import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Breadcrumb } from "@/components/Breadcrumb";
import { BuyBox } from "@/components/BuyBox";
import { PageTop } from "@/components/PageTop";
import { PhotoLens } from "@/components/PhotoLens";
import { ProductCard } from "@/components/ProductCard";
import { Reviews } from "@/components/Reviews";
import { stories } from "@/generated/stories";
import { collectionOf, formatPrice, getProduct, products } from "@/lib/products";
import { storyTitles } from "@/lib/story";

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;
export const generateStaticParams = () => products.map((p) => ({ slug: p.slug }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const product = getProduct((await params).slug);
  return { title: product?.name, description: product?.description };
}

export default async function Page({ params }: Props) {
  const product = getProduct((await params).slug);
  if (!product) notFound();
  const collection = collectionOf(product);
  const story = stories[product.slug];
  // Closest first: the number of matching levels in the path, such as jewellery, then earrings.
  const closeness = (path: string) => path.split("/").filter((slug, i) => slug === product.path.split("/")[i]).length;
  const related = products
    .filter((p) => p !== product && p.stock !== "sold-out")
    .sort((a, b) => closeness(b.path) - closeness(a.path))
    .slice(0, 4);

  return (
    <>
      <PageTop><Breadcrumb path={product.path} current={product.name} /></PageTop>
      <div className="product gutter">
        <div className="gallery">
          <PhotoLens src={product.photo.large} alt={product.photo.alt} />
          <div className="gallery-row">
            {product.trueSizePhoto && (
              <figure className="gallery-size">
                <div className="measured">
                  <Image src={product.trueSizePhoto.src} alt={product.trueSizePhoto.alt} className="photo" />
                  <div className="measure-line" aria-hidden="true" />
                </div>
                <figcaption>Length: {product.specs.find(([label]) => label === "Length")?.[1]}</figcaption>
              </figure>
            )}
            <figure>
              {product.wornPhoto
                ? <Image src={product.wornPhoto.src} alt={product.wornPhoto.alt} className="photo" />
                : <div className="photo-space">Photo to come</div>}
              <figcaption>{collection === "bags" ? "Carried" : "Worn"}</figcaption>
            </figure>
            {product.boxPhoto && (
              <figure>
                <Image src={product.boxPhoto.src} alt={product.boxPhoto.alt} className="photo" />
                <figcaption>Signature box</figcaption>
              </figure>
            )}
          </div>
        </div>
        <div className="product-info">
          <h1>{product.name}</h1>
          <p className="product-price price">{formatPrice(product.priceCents)}</p>
          <p className="product-description">{product.description}</p>
          {product.isExample && <p className="small example-note">Example only, not for sale yet. The price and details will change.</p>}
          <BuyBox slug={product.slug} priceCents={product.priceCents} stock={product.stock} option={product.option} />
          <h2>Size and materials</h2>
          <dl>
            {product.specs.map(([label, value]) => (
              <div key={label}><dt>{label}</dt><dd>{value}</dd></div>
            ))}
          </dl>
          {collection === "jewellery" && (
            <p className="small skin-note">
              Have a metal allergy? Check the metal details before you buy.{" "}
              <Link href="/care/#skin">Read the skin guide</Link>
            </p>
          )}
          <details><summary>Care</summary><p>{product.care}</p></details>
          <details><summary>Delivery</summary><p>[Delivery cost and timing]</p></details>
          <details>
            <summary>Returns</summary>
            <p>
              [Change of mind policy.] If an item is faulty or not as described, you have rights under the Australian
              Consumer Law.
            </p>
          </details>
        </div>
      </div>
      {story && (
        <section className="story gutter">
          <p className="lead">Every piece has a story behind it</p>
          <h2>{story.headline}</h2>
          <div className="story-parts">
            {story.parts.map(([title, text]) => (
              <div key={title}><h3>{storyTitles[title] ?? title}</h3><p>{text}</p></div>
            ))}
          </div>
        </section>
      )}
      <Reviews slug={product.slug} />
      <section className="section section--last gutter">
        <h2>Beautiful together</h2>
        <div className="grid grid--four">{related.map((p) => <ProductCard key={p.slug} product={p} />)}</div>
      </section>
    </>
  );
}
