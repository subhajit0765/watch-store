
import { gql, type StorefrontApi } from "@shopify/hydrogen";
import type { Route } from "./+types/products.$handle";
import { storefrontContext } from "../lib/context";

const PRODUCT_QUERY = gql(`
  query ProductDetails($handle: String!) {
    product(handle: $handle) {
        id
        title
        handle
        descriptionHtml
        productType
      featuredImage {
            url
            altText
        }
      priceRange {
        minVariantPrice {
                amount
                currencyCode
            }
        }
    }
}
`);

type ProductResult = StorefrontApi.ResultOf<typeof PRODUCT_QUERY>;

export async function loader({ params, context }: Route.LoaderArgs) {
  const handle = params.handle;

  if (!handle) {
    throw new Response("Product not found", { status: 404 });
  }

  const storefront = context.get(storefrontContext);

  const result = await storefront.graphql(PRODUCT_QUERY, {
    variables: { handle },
  });

  if (result.errors) {
    throw new Error(
      `Storefront API product query failed: ${
    result.errors
    .map((error) => error.message)
    .join("; ")
} `,
    );
  }

    if (!result.data) {
        throw new Error("Storefront API returned no product data.");
    }

    const product = result.data.product;

    if (!product) {
        throw new Response("Product not found", { status: 404 });
    }

  return { product };
}

export default function ProductDetails({
    loaderData,
}: {
    loaderData: Awaited<ReturnType<typeof loader>>;
}) {
    const { product } = loaderData;

    return (
        <div className="watch-store">
            <main className="product-detail-page">
                <div className="product-detail-image">
                    {product.featuredImage && (
                        <img
                            src={product.featuredImage.url}
                            alt={product.featuredImage.altText || product.title}
                        />
                    )}
                </div>

                <div className="product-detail-info">
                    <p className="product-category">
                        {product.productType || "WATCH"}
                    </p>

                    <h1>{product.title}</h1>

                    <p className="product-detail-price">
                        {product.priceRange.minVariantPrice.currencyCode}{" "}
                        {Number(product.priceRange.minVariantPrice.amount).toFixed(2)}
                    </p>

                    <div
                        className="product-detail-description"
                        dangerouslySetInnerHTML={{
                            __html: product.descriptionHtml,
                        }}
                    />
                </div>
            </main>
        </div>
    );
}