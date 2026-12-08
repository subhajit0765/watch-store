import {
  isRouteErrorResponse,
  Links,
  Meta,
  Outlet,
  Scripts,
  ScrollRestoration,
} from "react-router";
import { handleShopifyRedirects } from "@shopify/hydrogen";

import type { Route } from "./+types/root";
import { customerSessionManagerContext, requestContext, storefrontContext } from "./lib/context";
import { routeTemplates } from "./lib/route-templates";
import "./watch-store.css";

export {
  cacheContext,
  envContext,
  requestContext,
  storefrontContext,
  waitUntilContext,
  customerSessionManagerContext
} from "./lib/context";

export const middleware: Route.MiddlewareFunction[] = [
  async ({ context, request }, next) => {
    const storefrontClient = context.get(storefrontContext);
    
    let response = await next();

    // Make the response headers mutable.
    response = new Response(response.body, response);

    const sessionManager = context.get(customerSessionManagerContext);

    const sessionHeaders = new Headers(
      (await sessionManager.commit?.()) ?? undefined,
    );

    for (const [name, value] of sessionHeaders) {
      response.headers.append(name, value);
    }

    if (response.status === 404) {
      const redirectResponse = await handleShopifyRedirects({
        request,
        storefrontClient,
        routeTemplates,
      });

      if (redirectResponse) return redirectResponse;
    }

    context.get(requestContext).applyResponseHeaders(
      response.headers,
      response.status,
    );
    return response;
  },
];

export const links: Route.LinksFunction = () => [
  { rel: "preconnect", href: "https://fonts.googleapis.com" },
  {
    rel: "preconnect",
    href: "https://fonts.gstatic.com",
    crossOrigin: "anonymous",
  },
  {
    rel: "stylesheet",
    href: "https://fonts.googleapis.com/css2?family=Inter:ital,opsz,wght@0,14..32,100..900;1,14..32,100..900&display=swap",
  },
];

export function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <Meta />
        <Links />
      </head>
      <body>
        {children}
        <ScrollRestoration />
        <Scripts />
      </body>
    </html>
  );
}

export default function App() {
  return <Outlet />;
}

export function ErrorBoundary({ error }: Route.ErrorBoundaryProps) {
  let message = "Oops!";
  let details = "An unexpected error occurred.";
  let stack: string | undefined;

  if (isRouteErrorResponse(error)) {
    message = error.status === 404 ? "404" : "Error";
    details =
      error.status === 404
        ? "The requested page could not be found."
        : error.statusText || details;
  } else if (import.meta.env.DEV && error && error instanceof Error) {
    details = error.message;
    stack = error.stack;
  }

  return (
    <main className="pt-16 p-4 container mx-auto">
      <h1>{message}</h1>
      <p>{details}</p>
      {stack && (
        <pre className="w-full p-4 overflow-x-auto">
          <code>{stack}</code>
        </pre>
      )}
    </main>
  );
}
