import Image from "next/image";
import Link from "next/link";
import logo from "@/images/logo.webp";
import { sectionsIn } from "@/lib/products";
import { site } from "@/lib/site";

export function Footer() {
  return (
    <footer className="footer gutter">
      <div className="footer-top">
        <div className="footer-brand">
          <Image src={logo} alt="" className="footer-logo" />
          <div>
            <div className="footer-name">
              <span lang="hi" aria-hidden="true">{site.nameHindi}</span>
              <span className="logo-english">{site.name}</span>
            </div>
            {site.places.map(({ country, cities }) => <p key={country}>{cities.join(" and ")}, {country}</p>)}
          </div>
        </div>
        <div className="footer-links">
          <nav aria-label="Shop">
            <strong>Shop</strong>
            {sectionsIn("").map((c) => (
              <Link key={c.slug} href={`/shop/${c.slug}/`}>{c.name}</Link>
            ))}
          </nav>
          <nav aria-label="Help">
            <strong>Help</strong>
            <Link href="/help/#delivery">Delivery</Link>
            <Link href="/help/#returns">Returns</Link>
            <Link href="/care/">Care guide</Link>
            <Link href="/help/#contact">Contact</Link>
          </nav>
        </div>
      </div>
      <p className="small">ABN {site.abn}</p>
    </footer>
  );
}
