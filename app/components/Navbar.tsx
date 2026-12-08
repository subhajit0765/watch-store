
import { Link } from "react-router";

type NavbarProps = {
    cartCount: number;
    onCartClick: () => void;
};

export default function Navbar({ cartCount, onCartClick }: NavbarProps) {
    return (
        <header className="navbar">
            <Link to="/" className="logo">
                ⌚ WATCHÉ
            </Link>

            <nav className="nav-links">
                <Link to="/">Home</Link>
                <a href="#collection">Collection</a>
                <a href="#about">About</a>
                <a href="#contact">Contact</a>
            </nav>

            <div className="nav-actions">
                <button
                    className="cart-button"
                    onClick={onCartClick}
                >
                    🛒 Cart ({cartCount})
                </button>

                <Link
                    to="/account"
                    className="cart-button"
                >
                    👤 Account
                </Link>
            </div>
        </header>
    );
}
