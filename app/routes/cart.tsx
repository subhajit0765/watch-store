import { useState } from "react";
import { Link } from "react-router";

type CartItem = {
    id: number;
    name: string;
    price: number;
    image: string;
    quantity: number;
};

export default function Cart() {
    const [cartItems, setCartItems] = useState<CartItem[]>([]);

    const increaseQuantity = (id: number) => {
        setCartItems((items) =>
            items.map((item) =>
                item.id === id
                    ? { ...item, quantity: item.quantity + 1 }
                    : item
            )
        );
    };

    const decreaseQuantity = (id: number) => {
        setCartItems((items) =>
            items.map((item) =>
                item.id === id
                    ? { ...item, quantity: Math.max(1, item.quantity - 1) }
                    : item
            )
        );
    };

    const removeItem = (id: number) => {
        setCartItems((items) => items.filter((item) => item.id !== id));
    };

    const totalPrice = cartItems.reduce(
        (total, item) => total + item.price * item.quantity,
        0
    );

    return (
        <main className="cart-page">
            <h1>Your Shopping Cart</h1>

            {cartItems.length === 0 ? (
                <div className="empty-cart">
                    <h2>Your cart is empty 🛒</h2>
                    <p>You haven't added any watches yet.</p>

                    <Link to="/" className="add-button">
                        Continue Shopping
                    </Link>
                </div>
            ) : (
                <>
                    <div className="cart-items">
                        {cartItems.map((item) => (
                            <article className="cart-item" key={item.id}>
                                <img src={item.image} alt={item.name} />

                                <div className="cart-item-info">
                                    <h3>{item.name}</h3>
                                    <p>${item.price}</p>

                                    <div className="quantity-controls">
                                        <button
                                            onClick={() =>
                                                decreaseQuantity(item.id)
                                            }
                                        >
                                            −
                                        </button>

                                        <span>{item.quantity}</span>

                                        <button
                                            onClick={() =>
                                                increaseQuantity(item.id)
                                            }
                                        >
                                            +
                                        </button>
                                    </div>

                                    <button
                                        className="remove-button"
                                        onClick={() => removeItem(item.id)}
                                    >
                                        Remove
                                    </button>
                                </div>
                            </article>
                        ))}
                    </div>

                    <div className="cart-summary">
                        <h2>Total: ${totalPrice.toFixed(2)}</h2>

                        <button
                            className="add-button"
                            onClick={() => alert("Checkout coming soon!")}
                        >
                            Checkout
                        </button>
                    </div>
                </>
            )}
        </main>
    );
}