import { SITE } from "../../config/site";
import "./legal.css";

export default function TermsConditions() {
  return (
    <div className="content legal-content">
      <section className="legal-hero-section">
        <div className="overlay">
          <h1>Terms &amp; Conditions</h1>
          <p>Rules for using our website and services.</p>
        </div>
      </section>

      <section className="legal-body">
        <div className="container">
          <div className="legal-card">

            <h2>Terms &amp; Conditions</h2>

            <p>
              Welcome to {SITE.name}. By accessing or using this website, you agree to comply with
              and be bound by the following Terms &amp; Conditions. Please read them carefully before
              using our website or services.
            </p>

            <h2>1. Intellectual Property Rights</h2>

            <p>
              All content available on this website, including but not limited to text, graphics, images,
              logos, designs, videos, icons, product information, and other materials (“Content”), is the
              exclusive property of {SITE.name} unless otherwise stated.
            </p>

            <p>
              All trademarks, trade names, logos, service marks, and brand identities displayed on this
              website are owned by or licensed to {SITE.name}. Unauthorized use, reproduction, or
              distribution of any material from this website is strictly prohibited without prior written
              permission.
            </p>

            <p>
              The content provided on this website is intended solely for personal, informational, and
              non-commercial use. You may download or print limited portions of the content for personal
              reference only. However, you may not:
            </p>

            <ul className="terms-bullet-list">
              <li>Reproduce, republish, or redistribute website content for commercial purposes</li>
              <li>Modify, copy, transmit, or display any content without authorization</li>
              <li>Create derivative works based on website materials</li>
              <li>Sell, license, or exploit any part of the website or its content</li>
              <li>Use any logo, trademark, or branding elements without written consent</li>
            </ul>

            <p>
              Downloading or accessing content from this website does not transfer ownership rights or
              intellectual property rights to the user.
            </p>

            <h2>2. User Responsibilities &amp; Acceptable Use</h2>

            <p>
              By using this website, you agree to use it responsibly and lawfully. You must not engage
              in activities that may harm the website, its users, or {SITE.name}.
            </p>

            <p>While accessing or using this website, you agree NOT to:</p>

            <ul className="terms-bullet-list">
              <li>Interfere with or disrupt website functionality, servers, or networks</li>
              <li>Attempt unauthorized access through hacking, malware, or harmful activities</li>
              <li>Use the website or its content for unlawful, fraudulent, or misleading purposes</li>
              <li>Post or transmit abusive, defamatory, offensive, obscene, or harmful material</li>
              <li>Share content that infringes on the intellectual property or privacy rights of others</li>
              <li>Upload viruses, malicious code, worms, trojans, or harmful software</li>
              <li>Engage in spam, phishing, unsolicited promotions, or misleading advertisements</li>
              <li>Reverse engineer, decompile, or attempt to extract source code from the website</li>
              <li>Remove or alter copyright, trademark, or proprietary notices from website content</li>
              <li>Misrepresent association, endorsement, or affiliation with {SITE.name} without written permission</li>
            </ul>

            <p>
              Any misuse of this website may result in restricted access, legal action, or termination of
              services without prior notice.
            </p>

            <h2>3. Third-Party Links</h2>

            <p>
              This website may contain links to third-party websites for informational purposes. {SITE.name}
              does not control or guarantee the accuracy, relevance, or security of external websites
              and is not responsible for their content or privacy practices.
            </p>

            <p>
              Users are advised to review the terms and privacy policies of any third-party websites they
              visit.
            </p>

            <h2>4. Limitation of Liability</h2>

            <p>
              {SITE.name} strives to ensure that all information on this website is accurate and up to
              date. However, we do not guarantee the completeness, reliability, or accuracy of website
              content at all times.
            </p>

            <p>
              {SITE.name} shall not be held liable for any direct, indirect, incidental, or consequential
              damages arising from the use of, or inability to use, this website or its content.
            </p>

            <h2>5. Supply of Fasteners, Quotations, Payment and Returns</h2>

            <p>
              Products are manufactured and supplied to the specifications and standards agreed in the
              quotation or purchase order. Quotations are indicative, valid for the period stated in them,
              and are subject to confirmation of quantity, material grade, finish and delivery schedule.
              Prices are exclusive of GST and freight unless stated otherwise.
            </p>

            <p>
              Payment terms are as stated in the quotation or order confirmation. Delivery dates are
              estimates and may be affected by circumstances beyond our control.
            </p>

            <p>
              Goods found not to conform to the agreed specification must be reported in writing within a
              reasonable period of receipt, with batch details and supporting inspection data. After
              verification, {SITE.name} will repair, replace or credit the non-conforming goods. Goods made to
              custom drawings are not returnable except in the case of non-conformity. These terms are
              governed by the laws of India.
            </p>

            <h2>6. Changes to Terms &amp; Conditions</h2>

            <p>
              {SITE.name} reserves the right to update, modify, or revise these Terms &amp; Conditions at
              any time without prior notice. Continued use of the website after changes are posted
              constitutes your acceptance of the updated terms.
            </p>

            <h2>7. Contact Information</h2>

            <p>If you have any questions regarding these Terms &amp; Conditions, please contact us:</p>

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