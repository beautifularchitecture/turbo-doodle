import type { Metadata } from "next";
import { ShopPage } from "@/components/ShopPage";
import { sections } from "@/lib/products";
import { getTrail } from "@/lib/taxonomy";

type Props = { params: Promise<{ path: string[] }> };

export const dynamicParams = false;
export const generateStaticParams = () => sections.map((s) => ({ path: s.path.split("/") }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const section = getTrail((await params).path.join("/"))?.at(-1);
  return { title: section?.name, description: section?.intro };
}

export default async function Page({ params }: Props) {
  return <ShopPage path={(await params).path.join("/")} />;
}
