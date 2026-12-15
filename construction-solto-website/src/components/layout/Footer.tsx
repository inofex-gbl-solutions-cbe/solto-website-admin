import { Link, useLocation } from "react-router-dom";
import './css/footer.css';
import { SITE } from '../../config/site';

export default function Footer() {
  const location = useLocation();

  const isActive = (path: string) => {
    return location.pathname === path ? "krg-footer-link--active" : "";
  };

  const socialLinks = [
    { href: SITE.social.x, icon: "/img/twitter.svg", label: "Twitter" },
    { href: SITE.social.facebook, icon: "/img/fb.svg", label: "Facebook" },
    { href: SITE.social.youtube, icon: "/img/you-tube.svg", label: "YouTube" },
    { href: SITE.social.instagram, icon: "/img/insta.svg", label: "Instagram" },
    { href: SITE.social.linkedin, icon: "/img/linkedin.svg", label: "LinkedIn" },
  ];

  return (
    <footer className="krg-footer">
      <div className="container">
        <div className="krg-footer-links">
          {/* Company */}
          <ul>
            <li className="krg-footer-heading">Company</li>
            <li><Link to="/about-bgr" className={isActive("/about-bgr")}>About Solto</Link></li>
            <li><Link to="/forging-cold-heading" className={isActive("/forging-cold-heading")}>Manufacturing</Link></li>
            <li><Link to="/blogs" className={isActive("/blogs")}>Insights</Link></li>
            <li><Link to="/careers" className={isActive("/careers")}>Careers</Link></li>
          </ul>

          {/* Products */}
          <ul>
            <li className="krg-footer-heading">Explore Our Products</li>
            <li><Link to="/products" className={isActive("/products")}>Fasteners Catalogue</Link></li>
            <li><a href={SITE.shopUrl} target="_blank" rel="noopener noreferrer">Shop Online</a></li>
            <li><Link to="/partner-with-us" className={isActive("/partner-with-us")}>Become a Distributor</Link></li>
            <li><Link to="/faq" className={isActive("/faq")}>FAQ</Link></li>
          </ul>

          {/* Legal */}
          <ul>
            <li className="krg-footer-heading">Legal & Support</li>
            <li><Link to="/contact" className={isActive("/contact")}>Contact Us</Link></li>
            <li>
              <a
                href={`https://wa.me/${SITE.whatsapp}?text=Hello%20${encodeURIComponent(SITE.name)},%20I%20need%20customer%20support.`}
                target="_blank"
                rel="noopener noreferrer"
              >
                Live Chat / Customer Support
              </a>
            </li>
            <li><Link to="/privacy-policy" className={isActive("/privacy-policy")}>Privacy Policy</Link></li>
            <li><Link to="/terms-and-conditions" className={isActive("/terms-and-conditions")}>Terms & Conditions</Link></li>
          </ul>

          {/* Logo */}
          <div className="krg-footer-logo">
            <img src={SITE.logo} alt={`${SITE.name} logo`} />
            <p>Mfd & Mktg by {SITE.legalName}</p>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="krg-footer-bar">
          <div className="krg-footer-social">
            {socialLinks.map((social) => (
              <a
                key={social.label}
                href={social.href}
                target="_blank"
                rel="noreferrer"
                aria-label={social.label}
              >
                <img src={social.icon} alt={social.label} />
              </a>
            ))}
          </div>

          <p className="krg-footer-copyright">
            Copyright © 2026 {SITE.legalName}. All rights reserved.
          </p>

          <p className="krg-footer-powered">
            <a href="https://conceps.in/" target="_blank" rel="noreferrer">
              Powered by IGS-CBE
            </a>
          </p>
        </div>
      </div>
    </footer>
  );
}
