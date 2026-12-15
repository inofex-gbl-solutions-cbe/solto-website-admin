import { SITE } from "../../config/site";
import "./legal.css";

export default function PrivacyPolicy() {
  return (
    <div className="content legal-content">
      <section className="legal-hero-section">
        <div className="overlay">
          <h1>Privacy Policy</h1>
          <p>How we collect, use, and protect your information.</p>
        </div>
      </section>

      <section className="legal-body">
        <div className="container">
          <div className="legal-card">

            <h2>Privacy Policy</h2>

            <p>
              At {SITE.name}, we value and respect the privacy of every visitor to our website.
              This Privacy Policy explains how we collect, use, and protect your information when
              you visit or interact with our website. By accessing or using our website, you agree
              to the terms outlined below.
            </p>

            <p>
              {SITE.name} does not collect personally identifiable information such as your
              name, phone number, address, or email address unless you voluntarily provide it
              through contact forms, enquiry forms, or other communication channels available on
              our website.
            </p>

            <p>
              By submitting your details, you authorize us to contact you via phone, email, or SMS
              regarding our products, services, offers, or support information related to your enquiry.
            </p>

            <p>
              We maintain strict security procedures to safeguard your information from unauthorized
              access, misuse, disclosure, alteration, or destruction. Access to personal information
              is limited to authorized personnel and trusted service providers who are required to
              comply with our confidentiality and data protection standards.
            </p>

            <p>
              While we take every reasonable step to ensure the safety of your information,
              {SITE.name} is not responsible for the privacy practices or content of external
              websites linked to or from our website. Their respective privacy policies will govern
              any information shared with third-party websites. We recommend reviewing the privacy
              policies of those websites before sharing any personal information.
            </p>

            <h2>Cookie Policy</h2>

            <p>
              Our website may use cookies to improve your browsing experience and better understand
              user preferences. Cookies are small data files stored on your device that help us
              analyze website traffic, remember user preferences, and provide relevant product or
              service information.
            </p>

            <p>
              Most web browsers allow you to manage, disable, or delete cookies through browser
              settings. However, disabling cookies may affect certain features or functionality of
              the website.
            </p>

            <h2>Contact Us</h2>

            <p>
              If you have any questions, concerns, or requests regarding our Privacy Policy or
              Cookie Policy, please contact us at:
            </p>

            <p>
              📧 Email:{" "}
              <a href={`mailto:${SITE.email}`}>
                {SITE.email}
              </a>
            </p>

            {/* <p>
            🌐 Website:{" "}
            <a
              href="https://bgrenergy.in"
              target="_blank"
              rel="noopener noreferrer"
            >
              {SITE.name}
            </a>
          </p> */}

          </div>
        </div>
      </section>
    </div>
  );
}