import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import ScrollToTop from './ScrollToTop';
import BackToTop from './BackToTop';
import Layout from './components/layout/Layout';
import Home from './pages/home/Home';
import About from './pages/about/About';
import Capabilities from './pages/capabilities/Capabilities';
import CapabilityDetail from './pages/capabilities/CapabilityDetail';
import Products from './pages/products/Products';
import ProductDetail from './pages/products/ProductDetail';
import Downloads from './pages/downloads/Downloads';
import Enquiry from './pages/enquiry/Enquiry';
import Industries from './pages/industries/Industries';
import Projects from './pages/projects/Projects';
import ProjectDetail from './pages/projects/ProjectDetail';
import Quality from './pages/quality/Quality';
import Careers from './pages/careers/Careers';
import JobDetail from './pages/careers/JobDetail';
import Contact from './pages/contact/Contact';
import { PrivacyPolicy, TermsConditions } from './pages/legal/Legal';
import NotFound from './pages/notfound/NotFound';
import { useWebsiteBrand } from './lib/brand';
import { useContent } from './lib/content';

export default function App() {
  // branding and content from the admin (workspace of this website); both re-render the pages once they arrive
  useWebsiteBrand();
  useContent();
  return (
    <BrowserRouter>
      <ScrollToTop />
      <Routes>
        <Route path="/" element={<Layout />}>
          <Route index element={<Home />} />
          <Route path="about" element={<About />} />
          <Route path="capabilities" element={<Capabilities />} />
          <Route path="capabilities/:slug" element={<CapabilityDetail />} />
          <Route path="products" element={<Products />} />
          <Route path="products/:slug" element={<ProductDetail />} />
          <Route path="products-services" element={<Navigate to="/products" replace />} />
          <Route path="downloads" element={<Downloads />} />
          <Route path="enquiry" element={<Enquiry />} />
          <Route path="industries" element={<Industries />} />
          <Route path="projects" element={<Projects />} />
          <Route path="projects/:slug" element={<ProjectDetail />} />
          <Route path="quality" element={<Quality />} />
          <Route path="careers" element={<Careers />} />
          <Route path="careers/:id" element={<JobDetail />} />
          <Route path="contact" element={<Contact />} />
          <Route path="privacy-policy" element={<PrivacyPolicy />} />
          <Route path="terms-and-conditions" element={<TermsConditions />} />
          <Route path="*" element={<NotFound />} />
        </Route>
      </Routes>
      <BackToTop />
    </BrowserRouter>
  );
}
