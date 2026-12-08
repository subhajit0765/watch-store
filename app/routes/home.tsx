import { useState } from "react";
import Navbar from "../components/Navbar";
import HeroBanner from "../components/HeroBanner";
import WatchCard from "../components/WatchCard";
import Footer from "../components/Footer";
import { gql, type StorefrontApi } from "@shopify/hydrogen";
import type { Route } from "./+types/home";
import { storefrontContext } from "../lib/context";
import "../watch-store.css";

const PRODUCTS_QUERY = gql(`
  query FeaturedWatches {
    products(first: 10) {
      nodes {
        id
        title
        handle
        productType
        featuredImage {
          url
          altText
        }
        priceRange {
          minVariantPrice {
            amount
          }
        }
      }
    }
  }
`);

type ProductsResult = StorefrontApi.ResultOf<typeof PRODUCTS_QUERY>;

type CartItem = {
  id: number | string;
  name: string;
  price: number;
  image: string | null;
  quantity: number;
};

export async function loader({ context }: Route.LoaderArgs) {
  const storefront = context.get(storefrontContext);
  const result = await storefront.graphql(PRODUCTS_QUERY);

  if (result.errors) {
    throw new Error(
      `Storefront API product query failed: ${result.errors
        .map((error) => error.message)
        .join("; ")}`,
    );
  }

  if (!result.data) {
    throw new Error("Storefront API returned no product data.");
  }

  const products: ProductsResult["products"]["nodes"] =
    result.data.products.nodes;

  return {
    watches: products.map((product) => ({
      id: product.id,
      name: product.title,
      handle: product.handle,    
      price: Number(product.priceRange.minVariantPrice.amount),
      image: product.featuredImage?.url ?? null,
      category: product.productType || "WATCH",
    })),
  };
}

export default function Home({ loaderData }: Route.ComponentProps) {
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [isCartOpen, setIsCartOpen] = useState(false);

  const cartCount = cartItems.reduce(
    (count, item) => count + item.quantity,
    0
  );

  const cartTotal = cartItems.reduce(
    (total, item) => total + item.price * item.quantity,
    0
  );

  const addToCart = (
    watch: Route.ComponentProps["loaderData"]["watches"][number],
  ) => {
    setCartItems((items) => {
      const existingItem = items.find((item) => item.id === watch.id);

      if (existingItem) {
        return items.map((item) =>
          item.id === watch.id
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      }

      return [
        ...items,
        {
          id: watch.id,
          name: watch.name,
          price: watch.price,
          image: watch.image,
          quantity: 1,
        },
      ];
    });
  };

  const increaseQuantity = (id: CartItem["id"]) => {
    setCartItems((items) =>
      items.map((item) =>
        item.id === id
          ? { ...item, quantity: item.quantity + 1 }
          : item
      )
    );
  };

  const decreaseQuantity = (id: CartItem["id"]) => {
    setCartItems((items) =>
      items
        .map((item) =>
          item.id === id
            ? { ...item, quantity: item.quantity - 1 }
            : item
        )
        .filter((item) => item.quantity > 0)
    );
  };

  const removeItem = (id: CartItem["id"]) => {
    setCartItems((items) => items.filter((item) => item.id !== id));
  };

  return (
    <div className="watch-store">
      <Navbar
        cartCount={cartCount}
        onCartClick={() => setIsCartOpen(true)}
      />

      <HeroBanner />

      <main>
        <section className="collection" id="collection">
          <div className="section-heading">
            <h2>Featured Collection</h2>
            <p>
              Discover our handpicked selection of premium watches
            </p>
          </div>

          <div className="product-grid">
            {loaderData.watches.map((watch) => (
              <WatchCard
                key={watch.id}
                name={watch.name}
                handle={watch.handle}
                price={watch.price}
                image={watch.image}
                category={watch.category}
                onAddToCart={() => addToCart(watch)}
              />
            ))}
            {loaderData.watches.length === 0 && (
              <p>No products are currently available.</p>
            )}
          </div>
        </section>
      </main>

      <Footer />

      {isCartOpen && (
        <div className="cart-drawer-wrapper">
          <button
            className="cart-overlay"
            aria-label="Close cart"
            onClick={() => setIsCartOpen(false)}
          />

          <aside className="cart-drawer">
            <div className="cart-drawer-header">
              <h2>Your Cart ({cartCount})</h2>

              <button
                className="cart-close"
                onClick={() => setIsCartOpen(false)}
                aria-label="Close cart"
              >
                ×
              </button>
            </div>

            {cartItems.length === 0 ? (
              <div className="cart-empty">
                <p>Your cart is empty 🛒</p>

                <button
                  className="add-button"
                  onClick={() => setIsCartOpen(false)}
                >
                  Continue Shopping
                </button>
              </div>
            ) : (
              <>
                <div className="cart-drawer-items">
                  {cartItems.map((item) => (
                    <div className="cart-drawer-item" key={item.id}>
                      {item.image && <img src={item.image} alt={item.name} />}

                      <div className="cart-item-details">
                        <h3>{item.name}</h3>
                        <p className="cart-item-price">
                          ${item.price.toFixed(2)}
                        </p>

                        <div className="cart-quantity">
                          <button
                            onClick={() => decreaseQuantity(item.id)}
                            aria-label="Decrease quantity"
                          >
                            −
                          </button>

                          <span>{item.quantity}</span>

                          <button
                            onClick={() => increaseQuantity(item.id)}
                            aria-label="Increase quantity"
                          >
                            +
                          </button>
                        </div>

                        <button
                          className="cart-remove"
                          onClick={() => removeItem(item.id)}
                        >
                          Remove
                        </button>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="cart-drawer-footer">
                  <div className="cart-subtotal">
                    <span>Subtotal</span>
                    <strong>${cartTotal.toFixed(2)}</strong>
                  </div>

                  <p>Shipping and taxes calculated at checkout.</p>

                  <button
                    className="checkout-button"
                    onClick={() => alert("Demo checkout coming soon!")}
                  >
                    Checkout
                  </button>

                  <button
                    className="continue-shopping"
                    onClick={() => setIsCartOpen(false)}
                  >
                    Continue Shopping
                  </button>
                </div>
              </>
            )}
          </aside>
        </div>
      )}
    </div>
  );
}