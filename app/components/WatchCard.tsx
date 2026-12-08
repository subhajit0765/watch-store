import { useState } from "react";
import { useNavigate } from "react-router";

type WatchCardProps = {
    name: string;
    price: number;
    rating?: number;
    handle: string;
    image: string | null;
    category: string;
    onAddToCart: () => void;
};

export default function WatchCard({
    name,
    price,
    rating,
    handle,
    image,
    category,
    onAddToCart,
}: WatchCardProps) {
    const [showDetails, setShowDetails] = useState(false);
    const navigate = useNavigate();

    return (
        <>
            <article className="product-card">
                <div className="product-image">
                    {image && <img src={image} alt={name} loading="lazy" />}
                </div>

                <div className="product-info">
                    <p className="product-category">{category}</p>

                    <h3>{name}</h3>

                    {rating != null && <p className="rating">★ {rating} / 5</p>}

                    <p className="price">${price}</p>

                    <div className="product-actions">
                        <button className="add-button" onClick={onAddToCart}>
                            Add to Cart
                        </button>

                        <button
                            className="details-button"
                            onClick={() => navigate(`/products/${handle}`)}
                        >
                            Details
                        </button>
                    </div>
                </div>
            </article>

            {showDetails && (
                <div className="details-modal">
                    <button
                        className="modal-backdrop"
                        aria-label="Close product details"
                        onClick={() => setShowDetails(false)}
                    />

                    <section
                        className="details-content"
                        role="dialog"
                        aria-modal="true"
                        aria-labelledby="details-title"
                    >
                        <button
                            className="modal-close"
                            onClick={() => setShowDetails(false)}
                        >
                            ✕
                        </button>

                        {image && <img src={image} alt={name} />}

                        <p className="product-category">{category}</p>

                        <h2 id="details-title">{name}</h2>

                        {rating != null && (
                            <p className="rating">★ {rating} / 5</p>
                        )}

                        <p className="price">${price}</p>

                        <p className="details-description">
                            Discover the elegance and timeless design of this
                            premium {category.toLowerCase()} watch. Perfect for
                            everyday wear and special occasions.
                        </p>

                        <button
                            className="add-button"
                            onClick={() => {
                                onAddToCart();
                                setShowDetails(false);
                            }}
                        >
                            Add to Cart
                        </button>
                    </section>
                </div>
            )}
        </>
    );
}