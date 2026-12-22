import { getProducts } from "@/lib/data";
import { toSummary } from "@/lib/shop";

export const dynamic = "force-dynamic";

export async function GET() {
  const products = await getProducts();
  return Response.json(products.map(toSummary));
}
