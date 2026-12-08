
import {
    gql,
    createCustomerAccountClient,
} from "@shopify/hydrogen/customer-account";
import {
    Link,
    useLoaderData,
    useActionData,
} from "react-router";
import type { Route } from "./+types/account";
import {
    envContext,
    requestContext,
    customerSessionManagerContext,
} from "../lib/context";
import { getCustomerAccountSetup } from "../lib/customer-account.server";

const CUSTOMER_QUERY = gql(`
    query CurrentCustomer {
        customer {
            firstName
            lastName
            emailAddress {
                emailAddress
            }
            defaultAddress {
                id
                address1
                address2
                city
                zoneCode
                countryCode
                zip
                phoneNumber
            }
        }
    }
`);

const CUSTOMER_UPDATE_MUTATION = gql(`
    mutation UpdateCustomer($input: CustomerUpdateInput!) {
        customerUpdate(input: $input) {
            customer {
                firstName
                lastName
            }
            userErrors {
                field
                message
            }
        }
    }
`);

const CUSTOMER_ADDRESS_CREATE_MUTATION = gql(`
    mutation CreateCustomerAddress(
        $address: CustomerAddressInput!
        $defaultAddress: Boolean
    ) {
        customerAddressCreate(
            address: $address
            defaultAddress: $defaultAddress
        ) {
            customerAddress {
                id
            }
            userErrors {
                field
                message
            }
        }
    }
`);

const CUSTOMER_ADDRESS_UPDATE_MUTATION = gql(`
    mutation UpdateCustomerAddress(
        $addressId: ID!
        $address: CustomerAddressInput!
        $defaultAddress: Boolean
    ) {
        customerAddressUpdate(
            addressId: $addressId
            address: $address
            defaultAddress: $defaultAddress
        ) {
            customerAddress {
                id
            }
            userErrors {
                field
                message
            }
        }
    }
`);

const SUPPORTED_COUNTRY_CODES = [
    "IN",
    "US",
    "CA",
    "GB",
    "AU",
] as const;

type SupportedCountryCode =
    (typeof SUPPORTED_COUNTRY_CODES)[number];

function getFormValue(formData: FormData, name: string): string {
    const value = formData.get(name);

    return typeof value === "string" ? value.trim() : "";
}

export async function loader({ context }: Route.LoaderArgs) {
    const env = context.get(envContext);
    const shopId = env.SHOP_ID?.trim();

    if (!shopId) {
        throw new Error("Missing SHOP_ID.");
    }

    const currentRequestContext = context.get(requestContext);
    const sessionManager = context.get(customerSessionManagerContext);
    const { customerSession } = getCustomerAccountSetup(env);

    const accessToken = await customerSession.getOrRefreshAccessToken(
        sessionManager,
        currentRequestContext,
    );

    if (!accessToken) {
        const loggedIn = await customerSession.isLoggedIn(
            sessionManager,
            currentRequestContext,
        );

        return {
            status: loggedIn ? "error" : "signed-out",
            customer: null,
        } as const;
    }

    const customerAccount = createCustomerAccountClient({
        shopId,
        requestContext: currentRequestContext,
    });

    const { data, errors } = await customerAccount.graphql(
        CUSTOMER_QUERY,
        { accessToken },
    );

    if (errors || !data?.customer) {
        return {
            status: "error",
            customer: null,
        } as const;
    }

    return {
        status: "signed-in",
        customer: data.customer,
    } as const;
}

export async function action({ request, context }: Route.ActionArgs) {
    const env = context.get(envContext);
    const shopId = env.SHOP_ID?.trim();

    if (!shopId) {
        throw new Error("Missing SHOP_ID.");
    }

    const currentRequestContext = context.get(requestContext);
    const sessionManager = context.get(customerSessionManagerContext);
    const { customerSession } = getCustomerAccountSetup(env);

    const accessToken = await customerSession.getOrRefreshAccessToken(
        sessionManager,
        currentRequestContext,
    );

    if (!accessToken) {
        return {
            status: "error",
            message: "Please sign in before updating your profile.",
        } as const;
    }

    const formData = await request.formData();

    const firstName = getFormValue(formData, "firstName");
    const lastName = getFormValue(formData, "lastName");
    const phoneNumber = getFormValue(formData, "phoneNumber");
    const address1 = getFormValue(formData, "address1");
    const address2 = getFormValue(formData, "address2");
    const city = getFormValue(formData, "city");
    const zoneCode = getFormValue(formData, "zoneCode");
    const countryCode = getFormValue(formData, "countryCode");
    const zip = getFormValue(formData, "zip");
    const addressId = getFormValue(formData, "addressId");

    if (
        !firstName ||
        !lastName ||
        !phoneNumber ||
        !address1 ||
        !city ||
        !countryCode ||
        !zip
    ) {
        return {
            status: "error",
            message: "Please fill in all required fields.",
        } as const;
    }

    if (
        !SUPPORTED_COUNTRY_CODES.includes(
            countryCode as SupportedCountryCode,
        )
    ) {
        return {
            status: "error",
            message: "Please select a supported country.",
        } as const;
    }

    const customerAccount = createCustomerAccountClient({
        shopId,
        requestContext: currentRequestContext,
    });

    // Update customer name
    const customerUpdateResult = await customerAccount.graphql(
        CUSTOMER_UPDATE_MUTATION,
        {
            accessToken,
            variables: {
                input: {
                    firstName,
                    lastName,
                },
            },
        },
    );

    const customerUpdateData =
        customerUpdateResult.data?.customerUpdate;

    if (
        customerUpdateResult.errors ||
        !customerUpdateData ||
        customerUpdateData.userErrors.length > 0
    ) {
        return {
            status: "error",
            message:
                customerUpdateData?.userErrors[0]?.message ??
                "Unable to update your name.",
        } as const;
    }

    const address = {
        firstName,
        lastName,
        phoneNumber,
        address1,
        address2: address2 || undefined,
        city,
        zoneCode: zoneCode || undefined,
        countryCode: countryCode as SupportedCountryCode,
        zip,
    };

    // Update existing default address
    if (addressId) {
        const addressUpdateResult = await customerAccount.graphql(
            CUSTOMER_ADDRESS_UPDATE_MUTATION,
            {
                accessToken,
                variables: {
                    addressId,
                    address,
                    defaultAddress: true,
                },
            },
        );

        const addressUpdateData =
            addressUpdateResult.data?.customerAddressUpdate;

        if (
            addressUpdateResult.errors ||
            !addressUpdateData ||
            addressUpdateData.userErrors.length > 0
        ) {
            return {
                status: "error",
                message:
                    addressUpdateData?.userErrors[0]?.message ??
                    "Unable to update your address.",
            } as const;
        }
    } else {
        // Create a new default address
        const addressCreateResult = await customerAccount.graphql(
            CUSTOMER_ADDRESS_CREATE_MUTATION,
            {
                accessToken,
                variables: {
                    address,
                    defaultAddress: true,
                },
            },
        );

        const addressCreateData =
            addressCreateResult.data?.customerAddressCreate;

        if (
            addressCreateResult.errors ||
            !addressCreateData ||
            addressCreateData.userErrors.length > 0
        ) {
            return {
                status: "error",
                message:
                    addressCreateData?.userErrors[0]?.message ??
                    "Unable to save your address.",
            } as const;
        }
    }

    return {
        status: "success",
        message: "Your profile has been updated successfully.",
    } as const;
}

export default function Account() {
    const account = useLoaderData<typeof loader>();
    const actionData = useActionData<typeof action>();

    if (account.status === "signed-out") {
        return (
            <main className="account-page">
                <section className="account-card">
                    <div className="account-icon">👤</div>

                    <p className="account-eyebrow">
                        WATCHÉ MEMBERSHIP
                    </p>

                    <h1>My Account</h1>

                    <p className="account-description">
                        Sign in to access your personal profile,
                        orders and exclusive collection.
                    </p>

                    <div className="account-actions">
                        <a
                            href="/account/login?return_to=/account"
                            className="account-primary-button"
                        >
                            Sign In
                        </a>

                        <a
                            href="/account/login?return_to=/account"
                            className="account-secondary-button"
                        >
                            Create Account
                        </a>
                    </div>

                    <p className="account-note">
                        New to WATCHÉ? Create your customer account
                        to get started.
                    </p>
                </section>
            </main>
        );
    }

    if (account.status === "error" || !account.customer) {
        return (
            <main className="account-page">
                <section className="account-card">
                    <div className="account-icon">⚠️</div>

                    <h1>Account Unavailable</h1>

                    <p className="account-description">
                        We could not load your account details.
                        Please try again.
                    </p>

                    <a
                        href="/account/login?return_to=/account"
                        className="account-primary-button"
                    >
                        Sign In Again
                    </a>
                </section>
            </main>
        );
    }

    const {
        firstName,
        lastName,
        emailAddress,
        defaultAddress,
    } = account.customer;

    return (
        <main className="account-page">
            <section className="account-card account-profile-card">
                <div className="account-icon">👤</div>

                <p className="account-eyebrow">
                    WATCHÉ MEMBERSHIP
                </p>

                <h1>My Profile</h1>

                <p className="account-welcome">
                    Welcome, {firstName} {lastName}
                </p>

                <div className="account-profile-details">
                    <div className="account-detail">
                        <span>Email Address</span>
                        <p>
                            {emailAddress?.emailAddress ??
                                "Email not available"}
                        </p>
                    </div>
                </div>

                <h2>Personal Details</h2>

                {actionData?.status === "success" && (
                    <p className="account-note">
                        {actionData.message}
                    </p>
                )}

                {actionData?.status === "error" && (
                    <p className="account-note">
                        {actionData.message}
                    </p>
                )}

                <form
                    method="post"
                    className="account-profile-form"
                >
                    <input
                        type="hidden"
                        name="addressId"
                        value={defaultAddress?.id ?? ""}
                    />

                    <label className="account-form-field">
                        First Name
                        <input
                            type="text"
                            name="firstName"
                            defaultValue={firstName ?? ""}
                            required
                        />
                    </label>

                    <label className="account-form-field">
                        Last Name
                        <input
                            type="text"
                            name="lastName"
                            defaultValue={lastName ?? ""}
                            required
                        />
                    </label>

                    <label className="account-form-field">
                        Email Address
                        <input
                            type="email"
                            value={emailAddress?.emailAddress ?? ""}
                            readOnly
                        />
                    </label>

                    <label className="account-form-field">
                        Phone Number
                        <input
                            type="tel"
                            name="phoneNumber"
                            defaultValue={
                                defaultAddress?.phoneNumber ?? ""
                            }
                            placeholder="+91 9876543210"
                            required
                        />
                    </label>

                    <label className="account-form-field">
                        Address
                        <input
                            type="text"
                            name="address1"
                            defaultValue={defaultAddress?.address1 ?? ""}
                            placeholder="House number and street"
                            required
                        />
                    </label>

                    <label className="account-form-field">
                        Address Line 2
                        <input
                            type="text"
                            name="address2"
                            defaultValue={defaultAddress?.address2 ?? ""}
                            placeholder="Apartment, suite, etc. (optional)"
                        />
                    </label>

                    <label className="account-form-field">
                        City
                        <input
                            type="text"
                            name="city"
                            defaultValue={defaultAddress?.city ?? ""}
                            required
                        />
                    </label>

                    <label className="account-form-field">
                        State / Region Code
                        <input
                            type="text"
                            name="zoneCode"
                            defaultValue={defaultAddress?.zoneCode ?? ""}
                            placeholder="e.g. WB"
                        />
                    </label>

                    <label className="account-form-field">
                        Country
                        <select
                            name="countryCode"
                            defaultValue={
                                defaultAddress?.countryCode ?? "IN"
                            }
                            required
                        >
                            <option value="IN">India</option>
                            <option value="US">United States</option>
                            <option value="CA">Canada</option>
                            <option value="GB">United Kingdom</option>
                            <option value="AU">Australia</option>
                        </select>
                    </label>

                    <label className="account-form-field">
                        PIN Code / ZIP Code
                        <input
                            type="text"
                            name="zip"
                            defaultValue={defaultAddress?.zip ?? ""}
                            required
                        />
                    </label>

                    <button
                        type="submit"
                        className="account-primary-button"
                    >
                        Save Profile
                    </button>
                </form>

                <div className="account-actions">
                    <Link
                        to="/account"
                        className="account-secondary-button"
                    >
                        My Profile
                    </Link>

                    <form method="post" action="/account/logout">
                        <button
                            type="submit"
                            className="account-primary-button"
                        >
                            Sign Out
                        </button>
                    </form>
                </div>
            </section>
        </main>
    );
}
