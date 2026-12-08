
import {
    createCustomerAccountServerHandlers,
    createCustomerSession,
} from "@shopify/hydrogen/customer-account";

let customerAccountSetup:
    | ReturnType<typeof initializeCustomerAccount>
    | undefined;

function initializeCustomerAccount(env: Env) {
    const shopId = env.SHOP_ID?.trim();
    const clientId = env.PUBLIC_CUSTOMER_ACCOUNT_API_CLIENT_ID?.trim();

    if (!shopId || !clientId) {
        throw new Error(
            "Missing SHOP_ID or PUBLIC_CUSTOMER_ACCOUNT_API_CLIENT_ID.",
        );
    }

    const customerSession = createCustomerSession({
        shopId,
        customerAccountApiClientId: clientId,
    });

    const customerAccountHandlers = createCustomerAccountServerHandlers({
        customerSession,
        defaultPostLoginRedirectPathname: "/account",
        postLogoutRedirectUri: "/",
    });

    return {
        customerSession,
        customerAccountHandlers,
    };
}

export function getCustomerAccountSetup(env: Env) {
    if (!customerAccountSetup) {
        customerAccountSetup = initializeCustomerAccount(env);
    }

    return customerAccountSetup;
}
