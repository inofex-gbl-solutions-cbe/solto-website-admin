import { Link, useNavigate } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { SITE } from '../../config/site';
import './notfound-css/notfound.css';

export default function NotFound() {
  const navigate = useNavigate();

  return (
    <div className="notfound-content">
      <Helmet prioritizeSeoTags>
        <title>{`404 Page Not Found | ${SITE.name}`}</title>
        <meta
          name="description"
          content={`The page you are looking for could not be found. Return to the ${SITE.name} homepage.`}
        />
        <meta name="robots" content="noindex, follow" />
      </Helmet>

      <section className="notfound-section">
        <div className="container notfound-inner">
          <p className="notfound-code">404</p>

          <h1 className="notfound-title">Page Not Found</h1>

          <p className="notfound-text">
            The page you are looking for may have been moved, renamed, or no longer exists.
            Browse our fasteners or get in touch and we will help you find what you need.
          </p>

          <div className="notfound-actions">
            <Link className="notfound-btn-primary" to="/">
              Back to Home
            </Link>
            <button type="button" className="notfound-btn-secondary" onClick={() => navigate(-1)}>
              Go Back
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
