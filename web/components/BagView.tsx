"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { OrderForm, OrderSent, type Sent } from "@/components/OrderForm";
import { MAX_QUANTITY, setQuantity, useBag } from "@/lib/bag";
import { formatPrice, getProduct } from "@/lib/products";
import { orderPreview, ordersOpen } from "@/lib/site";

export function BagView() {
  const [sent, setSent] = useState<Sent | null>(null);
  const lines = useBag().flatMap((item) => {
    const product = getProduct(item.slug);
    return product ? [{ ...item, product }] : [];
  });

  if (sent) return <OrderSent sent={sent} onBack={() => setSent(null)} />;
  if (lines.length === 0) {
    return <p>Your cart is empty. <Link href="/shop/">Shop the collection</Link></p>;
  }

  const priced = lines.every((line) => line.product.priceCents !== null);
  const total = lines.reduce((sum, line) => sum + (line.product.priceCents ?? 0) * line.quantity, 0);
  // Examples and products without a price can never be ordered.
  const canOrder = ordersOpen && priced && (orderPreview || !lines.some((line) => line.product.isExample));
  const mixed = new Set(lines.map((line) => line.product.stock)).size > 1;

  return (
    <>
      <ul className="bag-lines">
        {lines.map(({ slug, option, quantity, product }) => {
          const label = option ? `${product.name}, ${option}` : product.name;
          return (
            <li key={`${slug} ${option}`}>
              <Image src={product.photo.src} alt="" className="photo photo--product" />
              <div>
                <Link href={`/product/${slug}/`}>{product.name}</Link>
                {option && <div className="small">{option}</div>}
                {product.stock === "pre-order" && <div className="small">Pre-order. Expected dispatch: [date]</div>}
                <div className="price">{formatPrice(product.priceCents)}</div>
              </div>
              <div className="quantity">
                <button type="button" aria-label={`One fewer: ${label}`} onClick={() => setQuantity(slug, option, quantity - 1)}>−</button>
                <span aria-label={`Quantity ${quantity}`}>{quantity}</span>
                <button
                  type="button"
                  aria-label={`One more: ${label}`}
                  disabled={quantity >= MAX_QUANTITY}
                  onClick={() => setQuantity(slug, option, quantity + 1)}
                >
                  +
                </button>
              </div>
            </li>
          );
        })}
      </ul>
      {mixed && <p className="small">Your cart has ready stock and pre-order items. [Say whether they ship together.]</p>}
      <p className="bag-total">
        <span>Total before delivery</span>
        <span className="price">{priced ? formatPrice(total) : "[total]"}</span>
      </p>
      {canOrder ? (
        <OrderForm
          lines={lines.map(({ slug, option, quantity, product }) => ({
            slug, option, quantity, name: product.name, price: formatPrice(product.priceCents), preOrder: product.stock === "pre-order",
          }))}
          total={formatPrice(total)}
          onSent={setSent}
        />
      ) : (
        <>
          <button type="button" className="button" disabled>Send order request</button>
          <p className="small">{ordersOpen ? "Your cart has an example product, which cannot be ordered. Remove it to continue." : "Orders are not open yet."}</p>
        </>
      )}
    </>
  );
}
