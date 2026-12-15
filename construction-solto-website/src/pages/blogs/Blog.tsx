import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import './blogs-css/blog.css';
import { blogData, blogImageUrl } from './blogData';
import { SITE } from '../../config/site';

export default function Blog() {
  const [visibleCount, setVisibleCount] = useState(6);
  const blogs = blogData;

  return (
    <>
      <Helmet>
        <title>{`Fastener Insights & Engineering Guides | ${SITE.name}`}</title>
        <meta
          name="description"
          content={`Practical guides on bolts, nuts, washers, screws and anchors from ${SITE.name}: grades, finishes, threads, torque and quality.`}
        />
      </Helmet>

      <div className="blog-content">
        <div className="banner">
          <div className="banner-text">
            <h1 className="banner-h1">Blogs & Industry Insights</h1>
            <p className="banner-p">Practical engineering guidance on fasteners</p>
          </div>
        </div>

        <div className="container blog-section">
          <div className="image-section">
            <div className="row" id="blogContainer">
              {blogs.slice(0, visibleCount).map(blog => (
                <div key={blog.id} className="col-lg-4 blog-card">
                  <img src={blogImageUrl(blog.image)} className="img1" alt={blog.title} />
                  <div>
                    <h1 className="blog-section-h1">{blog.title}</h1>
                    <p className="blog-section-p">{blog.desc}</p>
                    <Link to={`/insights/${blog.slug}`} className="read-more">Read More</Link>
                    <br />
                    <img src="/blog-images/Vector 26.png" alt="arrow" />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {visibleCount < blogs.length && (
            <div className="text-center mt-4">
              <button className="blog-btn" id="loadMoreBtn" onClick={() => setVisibleCount(p => p + 3)}>
                Read more Blogs
              </button>
            </div>
          )}
        </div>
      </div>
    </>
  );
}
