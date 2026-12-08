import type {
  CacheInstance,
  ShopifyRequestContext,
} from "@shopify/hydrogen";
import { createContext } from "react-router";

import type {
  WritableCustomerSessionManager,
} from "@shopify/hydrogen/customer-account";

import type { StorefrontClient } from "./storefront";

export const envContext = createContext<Env>();
export const cacheContext = createContext<CacheInstance>();
export const waitUntilContext =
  createContext<ExecutionContext["waitUntil"]>();
export const requestContext = createContext<ShopifyRequestContext>();
export const storefrontContext = createContext<StorefrontClient>();
export const customerSessionManagerContext =
  createContext<WritableCustomerSessionManager>();