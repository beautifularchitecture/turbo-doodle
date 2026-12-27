"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { SearchBox } from "@/components/SearchBox";
import { ShopMenu } from "@/components/ShopMenu";
import feather from "@/images/logo-feather.webp";
import { useBag } from "@/lib/bag";
import { site } from "@/lib/site";

const links = [
  { href: "/group-orders/", label: "Group orders" },
  { href: "/care/", label: "Care guide" },
  { href: "/about/", label: "About" },
];

export function Header() {
  const path = usePathname();
  const count = useBag().reduce((total, item) => total + item.quantity, 0);
  return (
    <header className="header glass">
      <Link href="/" className="logo">
        <Image src={feather} alt="" className="logo-feather" loading="eager" />
        <span lang="hi" aria-hidden="true">{site.nameHindi}</span>
        <span className="logo-english">{site.name}</span>
      </Link>
      <nav aria-label="Main">
        <ShopMenu />
        {links.map(({ href, label }) => (
          <Link key={href} href={href} aria-current={path.startsWith(href) ? "page" : undefined}>
            {label}
          </Link>
        ))}
      </nav>
      <SearchBox />
      <Link href="/bag/" className="bag-link">
        Bag{count > 0 && <> ({count})</>}
      </Link>
    </header>
  );
}
