
export default function Footer() {
    return (
        <footer className="footer">
            <div className="footer-content">
                <div className="footer-brand" id="about">
                    <h3>⌚ WATCHÉ</h3>
                    <p>More than time. A lifestyle.</p>
                    <p>Premium watches for every moment.</p>
                </div>

                <div>
                    <h3>Quick Links</h3>
                    <a href="#home">Home</a>
                    <a href="#collection">Collection</a>
                    <a href="#about">About Us</a>
                </div>

                <div id="contact">
                    <h3>Contact Us</h3>
                    <p>hello@watche-demo.com</p>
                    <p>+91 98765 43210</p>
                    <p>India</p>
                </div>

                <div>
                    <h3>Follow Us</h3>
                    <a href="#contact">Instagram</a>
                    <a href="#contact">Facebook</a>
                    <a href="#contact">YouTube</a>
                </div>
            </div>

            <div className="copyright">
                © 2026 WATCHÉ. All rights reserved. Demo Store.
            </div>
        </footer>
    );
}
