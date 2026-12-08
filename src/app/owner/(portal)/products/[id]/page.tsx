import { Suspense } from "react";
import { notFound } from "next/navigation";
import { getAllProductsUncached } from "@/lib/catalog";
import { Loading } from "../../ui";
import ProductForm from "../ProductForm";

export default function EditProduct({ params }: PageProps<"/owner/products/[id]">) {
  return <Suspense fallback={<Loading />}><Edit params={params} /></Suspense>;
}

async function Edit({ params }: Pick<PageProps<"/owner/products/[id]">, "params">) {
  const { id } = await params;
  const product = (await getAllProductsUncached()).find((p) => p.id === id);
  if (!product) notFound();
  return <ProductForm product={product} />;
}
