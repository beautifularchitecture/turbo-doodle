import Image from "next/image";
import Link from "next/link";
import { formatPrice, type Product } from "@/lib/products";

const stockLabel = { ready: null, "pre-order": "Pre-order", "sold-out": "Sold out" };

export function ProductCard({ product }: { product: Product }) {
  const label = stockLabel[product.stock];
  return (
    <Link href={`/product/${product.slug}/`} className="card" data-stock={product.stock}>
      <Image src={product.photo.src} alt={product.photo.alt} className="photo photo--product" />
      <span className="card-name">{product.name}</span>
      <span className="small">{product.detail}</span>
      <span className="card-price price">
        {formatPrice(product.priceCents)}
        {label && <span className="muted"> · {label}</span>}
      </span>
    </Link>
  );
}
