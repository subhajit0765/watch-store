
import { type RouteConfig, index, route } from "@react-router/dev/routes";

export default [
    index("routes/home.tsx"),
    route("products/:handle", "routes/products.$handle.tsx"),
    route("account", "routes/account.tsx"),
] satisfies RouteConfig;
