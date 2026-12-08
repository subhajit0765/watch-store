import {
  handleShopifyRoutes,
} from "@shopify/hydrogen";
import {
  createRequestHandler,
  RouterContextProvider,
} from "react-router";
import * as serverBuild from "virtual:react-router/server-build";
import { routeTemplates } from "~/lib/route-templates";
import { createRequestStorefrontClient } from "~/lib/storefront";
import { createRequestCustomerSessionManager } from "~/lib/customer-session.server";
import { getCustomerAccountSetup } from "~/lib/customer-account.server";

const handleRequest = createRequestHandler(serverBuild, import.meta.env.MODE);

export default {
  async fetch(
    request: Request,
    env: Env,
    executionContext: ExecutionContext,
  ): Promise<Response> {
    const waitUntil = executionContext.waitUntil.bind(executionContext);
    const cache = await caches.open("hydrogen");
    const storefrontClient = createRequestStorefrontClient(
      request,
      env,
      cache,
      waitUntil,
    );
    const shopifyRequestContext = storefrontClient.requestContext;
    const sessionSecret = env.SESSION_SECRET?.trim();

    if (!sessionSecret) {
      throw new Error("Missing required environment variable SESSION_SECRET.");
    }

    const sessionManager = await createRequestCustomerSessionManager(
      request,
      sessionSecret,
    );

    const { customerAccountHandlers } = getCustomerAccountSetup(env);
    const context = new RouterContextProvider();
    const rootModule = serverBuild.routes.root?.module as
      | typeof import("./app/root")
      | undefined;

    if (!rootModule) {
      throw new Error("React Router did not include its root route module.");
    }

    context.set(rootModule.envContext, env);
    context.set(rootModule.cacheContext, cache);
    context.set(rootModule.waitUntilContext, waitUntil);
    context.set(rootModule.requestContext, shopifyRequestContext);
    context.set(rootModule.storefrontContext, storefrontClient);
    context.set(rootModule.customerSessionManagerContext, sessionManager);
    const shopifyRoute = handleShopifyRoutes({
      request,
      requestContext: shopifyRequestContext,
      storefrontClient,
      routeTemplates,
      sessionManager,
      handlers: [customerAccountHandlers],
    });

    if (shopifyRoute) return shopifyRoute;

    return handleRequest(request, context);
  },
};
