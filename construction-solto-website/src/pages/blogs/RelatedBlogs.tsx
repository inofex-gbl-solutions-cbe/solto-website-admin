import { Link } from 'react-router-dom';
import { blogData, blogImageUrl } from './blogData';

interface RelatedBlogsProps {
  currentBlogId: number;
}

export default function RelatedBlogs({ currentBlogId }: RelatedBlogsProps) {
  const start = blogData.findIndex(b => b.id === currentBlogId);
  const related = [1, 2, 3]
    .map(i => blogData[(start + i) % blogData.length])
    .filter(b => b && b.id !== currentBlogId);

  return (
    <section className="section-blog">
      <div className="container">
        <h1 className="section-blog-h1">
          <span style={{ color: '#d32a1b' }}>Related</span>{' '}
          <span style={{ color: '#6f7069' }}>Blogs</span>
        </h1>

        <div className="row">
          {related.map(blog => (
            <div key={blog.id} className="col-lg-4 blog-card">
              <img src={blogImageUrl(blog.image)} className="inner-image" alt={blog.title} />
              <div>
                <h1 className="blog-section-text">{blog.title}</h1>
                <p className="blog-inner-section-p">
                  {blog.desc.length > 80 ? blog.desc.substring(0, 80) + '...' : blog.desc}
                </p>
                <Link
                  to={`/insights/${blog.slug}`}
                  className="section-blog-read-more"
                  style={{ textDecoration: 'none', color: '#d32a1b' }}
                >
                  Read More
                </Link>
                <br />
                <img src="/blog-images/Vector 26.png" className="img" alt="arrow" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
