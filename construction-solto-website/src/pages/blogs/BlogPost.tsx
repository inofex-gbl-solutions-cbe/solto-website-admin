import { Link, Navigate, useParams } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import './blogs-css/blogs-inner.css';
import InnerBanner from './InnerBanner';
import RelatedBlogs from './RelatedBlogs';
import FaqSection from './FaqSection';
import SchemaMarkup from '../../components/SchemaMarkup';
import { SITE } from '../../config/site';
import { getBlogBySlug, blogImageUrl } from './blogData';

const postFaqs = [
  {
    id: 'q1',
    question: 'Can you supply fasteners made to my drawing?',
    answer: 'Yes. Share your drawing or sample with the material, grade and finish required and our team will confirm feasibility, quantity and lead time.',
  },
  {
    id: 'q2',
    question: 'Do you provide test certificates?',
    answer: 'Material and product test certificates can be provided on request. Please mention the requirement when you place your enquiry.',
  },
];

export default function BlogPost() {
  const { slug } = useParams<{ slug: string }>();
  const post = getBlogBySlug(slug);

  if (!post) return <Navigate to="/blogs" replace />;

  const url = `${SITE.url}/insights/${post.slug}`;
  const imageAbs = `${SITE.url}${blogImageUrl(post.image)}`;
  const schema = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    mainEntityOfPage: { '@type': 'WebPage', '@id': url },
    headline: post.title,
    description: post.desc,
    image: imageAbs,
    datePublished: post.date,
    author: { '@type': 'Organization', name: SITE.name, url: SITE.url },
    publisher: { '@type': 'Organization', name: SITE.name, url: SITE.url },
  };

  return (
    <>
      <Helmet>
        <title>{`${post.title} | ${SITE.name}`}</title>
        <meta name="description" content={post.desc} />
        <link rel="canonical" href={url} />
        <meta property="og:title" content={post.title} />
        <meta property="og:description" content={post.desc} />
        <meta property="og:type" content="article" />
        <meta property="og:image" content={imageAbs} />
      </Helmet>
      <SchemaMarkup schemas={[schema]} />

      <div>
        <InnerBanner image={blogImageUrl(post.image)} title={post.title} />

        <section className="saving-section">
          <div className="container">
            <h1 className="saving-section-title col-lg-12">
              <span style={{ color: '#d32a1b' }}>{post.title}</span>
            </h1>
            <p className="saving-section-p">
              {post.desc}
              <br />
              <small>
                {new Date(post.date).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })}
              </small>
            </p>

            <div className="saving-section-image">
              <img src={blogImageUrl(post.image)} alt={post.title} />
            </div>

            <div className="row justify-content-center blog-content-body">
              <div className="col-lg-12">
                {post.body.map((block, i) => {
                  switch (block.type) {
                    case 'h2':
                      return <h2 key={i} className="blog-body-h2">{block.text}</h2>;
                    case 'p':
                      return <p key={i} className="blog-body-p">{block.text}</p>;
                    case 'ul':
                      return (
                        <ul key={i} className="blog-bullet-list">
                          {block.items.map((it, j) => <li key={j}>{it}</li>)}
                        </ul>
                      );
                    case 'table':
                      return (
                        <div key={i} style={{ overflowX: 'auto', marginBottom: 28 }}>
                          <table className="table table-bordered">
                            <thead>
                              <tr>{block.head.map((h, j) => <th key={j}>{h}</th>)}</tr>
                            </thead>
                            <tbody>
                              {block.rows.map((r, j) => (
                                <tr key={j}>{r.map((c, k) => <td key={k}>{c}</td>)}</tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      );
                    default:
                      return null;
                  }
                })}
                <p className="blog-body-p">
                  Need help specifying fasteners? <Link to="/contact">Contact {SITE.name}</Link> or email{' '}
                  <a href={`mailto:${SITE.email}`}>{SITE.email}</a>.
                </p>
              </div>
            </div>
          </div>
        </section>

        <FaqSection faqData={postFaqs} />
        <RelatedBlogs currentBlogId={post.id} />
      </div>
    </>
  );
}
