"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Checkout } from "@/components/Checkout";
import { Invoice } from "@/components/Invoice";
import { SamplePayment } from "@/components/SamplePayment";
import { MAX_QUANTITY, setQuantity, useBag } from "@/lib/bag";
import { formatPrice, getProduct } from "@/lib/products";
import type { Order } from "@/lib/order";
import { useShop } from "@/lib/shop";

export function BagView() {
  const [placed, setPlaced] = useState<Order | null>(null);
  const [sample, setSample] = useState(false);
  const shop = useShop();
  const lines = useBag().flatMap((item) => {
    const product = getProduct(item.slug);
    return product ? [{ ...item, product }] : [];
  });

  if (placed) return <Placed order={placed} />;
  if (lines.length === 0) {
    return <p>Your cart is empty. <Link href="/shop/">Shop the collection</Link></p>;
  }

  const priced = lines.every((line) => line.product.priceCents !== null);
  const total = lines.reduce((sum, line) => sum + (line.product.priceCents ?? 0) * line.quantity, 0);
  // Examples and products without a price can never be ordered.
  const canOrder = shop?.orders && priced && (shop.examples || !lines.some((line) => line.product.isExample));
  const mixed = new Set(lines.map((line) => line.product.stock)).size > 1;

  if (sample) return <SamplePayment total={priced ? formatPrice(total) : "[total]"} onBack={() => setSample(false)} />;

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
      {shop?.deliveryCents != null && (
        <p className="bag-delivery"><span>Delivery</span><span className="price">{formatPrice(shop.deliveryCents)}</span></p>
      )}
      <p className="bag-total">
        <span>{shop?.deliveryCents != null ? "Total" : "Total before delivery"}</span>
        <span className="price">{priced ? formatPrice(total + (shop?.deliveryCents ?? 0)) : "[total]"}</span>
      </p>
      {canOrder ? (
        <Checkout items={lines.map(({ slug, option, quantity }) => ({ slug, option, quantity }))} shop={shop} onPlaced={setPlaced} />
      ) : (
        <>
          {shop && !shop.orders
            ? <button type="button" className="button" onClick={() => setSample(true)}>See a sample payment</button>
            : <button type="button" className="button" disabled>Place order</button>}
          <p className="small">{shop?.orders ? "Your cart has an example product, which cannot be ordered. Remove it to continue." : "Orders are not open yet."}</p>
        </>
      )}
    </>
  );
}

function Placed({ order }: { order: Order }) {
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => heading.current?.focus(), []);
  return (
    <div className="order-sent">
      <h2 ref={heading} tabIndex={-1}>Thank you. We have your order.</h2>
      <p>Your order number is <strong>{order.reference}</strong>. We will email {order.buyer.email} to confirm stock, the delivery cost and how to pay. Nothing has been charged.</p>
      <Invoice order={order} />
    </div>
  );
}
