import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { BuyBox } from "@/components/BuyBox";
import { ProductCard } from "@/components/ProductCard";
import { formatPrice, getCategory, getProduct, products } from "@/lib/products";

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
  const category = getCategory(product.category)!;
  const main = product.mainPhoto ?? product.photo;
  // One piece from each other collection, then one more from the same one.
  const others = products.filter((p) => p !== product && p.stock !== "sold-out");
  const related = [
    ...others.filter((p, i) => p.category !== category.slug && others.findIndex((o) => o.category === p.category) === i),
    ...others.filter((p) => p.category === category.slug).slice(0, 1),
  ];

  return (
    <>
      <nav aria-label="Breadcrumb" className="breadcrumb gutter">
        <Link href="/shop/">Shop</Link>
        <span aria-hidden="true">/</span>
        <Link href={`/shop/${category.slug}/`}>{category.name}</Link>
      </nav>
      <div className="product gutter">
        <div className="gallery">
          <Image src={main.src} alt={main.alt} className="photo" preload />
          <div className="gallery-row">
            {product.trueSizePhoto && (
              <figure className="gallery-size">
                <div className="measured">
                  <Image src={product.trueSizePhoto.src} alt={product.trueSizePhoto.alt} className="photo" />
                  <div className="measure-line" aria-hidden="true" />
                </div>
                <figcaption>True size, [00] mm</figcaption>
              </figure>
            )}
            <figure>
              <div className="photo-space">Photo to come</div>
              <figcaption>{product.category === "bags" ? "Carried" : "Worn"}</figcaption>
            </figure>
          </div>
        </div>
        <div className="product-info">
          <h1>{product.name}</h1>
          <p className="product-price price">{formatPrice(product.priceCents)}</p>
          <p className="product-description">{product.description}</p>
          <BuyBox slug={product.slug} priceCents={product.priceCents} stock={product.stock} option={product.option} />
          <h2>Size and materials</h2>
          <dl>
            {product.specs.map(([label, value]) => (
              <div key={label}><dt>{label}</dt><dd>{value}</dd></div>
            ))}
          </dl>
          {product.category === "jewellery" && (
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
      <section className="section section--last gutter">
        <h2>Lovely together</h2>
        <div className="grid grid--four">{related.map((p) => <ProductCard key={p.slug} product={p} />)}</div>
      </section>
    </>
  );
}
