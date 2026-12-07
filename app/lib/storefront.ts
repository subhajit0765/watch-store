import {
  createShopifyRequestContext,
  createStorefrontClient,
  defineShopifyI18n,
  type CacheInstance,
} from "@shopify/hydrogen";

export type StorefrontClient = ReturnType<typeof createRequestStorefrontClient>;

const i18n = defineShopifyI18n({
  defaultLocale: { country: "US", language: "EN" },
});

function getBuyerIp(request: Request) {
  for (const header of ["oxygen-buyer-ip", "cf-connecting-ip"]) {
    const ip = request.headers.get(header)?.trim();
    if (ip) return ip;
  }

  const { hostname } = new URL(request.url);
  return hostname === "localhost" || hostname === "127.0.0.1"
    ? "127.0.0.1"
    : undefined;
}

export function createRequestStorefrontClient(
  request: Request,
  env: Env,
  cache: CacheInstance,
  waitUntil: ExecutionContext["waitUntil"],
) {
  const buyerIp = getBuyerIp(request);
  const storeDomain = env.PUBLIC_STORE_DOMAIN;

  if (!storeDomain) {
    throw new Error("Missing required environment variable PUBLIC_STORE_DOMAIN.");
  }

  const config = {
    storeDomain,
    publicStorefrontToken: env.PUBLIC_STOREFRONT_API_TOKEN,
    storefrontId: env.PUBLIC_STOREFRONT_ID,
    cache,
    waitUntil,
  };

  if (env.PRIVATE_STOREFRONT_API_TOKEN) {
    if (!buyerIp) {
      throw new Error(
        "A trusted buyer IP is required when using PRIVATE_STOREFRONT_API_TOKEN.",
      );
    }

    return createStorefrontClient({
      type: "private",
      requestContext: createShopifyRequestContext({
        request,
        i18n,
        buyerIp,
      }),
      config: {
        ...config,
        privateStorefrontToken: env.PRIVATE_STOREFRONT_API_TOKEN,
      },
    });
  }

  return createStorefrontClient({
    type: "public",
    requestContext: createShopifyRequestContext({ request, i18n }),
    config,
  });
}
