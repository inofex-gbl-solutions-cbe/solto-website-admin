import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import ScrollToTop from './ScrollToTop';
import FloatingDock from "./components/dock/FloatingDock";

import Layout from './components/layout/Layout';

import Home from './pages/home/Home';

import AboutBGR from './pages/about/About-krg';

import ForgingColdHeading from './pages/manufacturing/AdvancedPVModuleFacility';
import ThreadRollingMachining from './pages/manufacturing/Indias1stInSegment';
import HeatTreatmentPlating from './pages/manufacturing/AiTechnology';
import TestingInspection from './pages/manufacturing/TestingInspection';
import ProductionCapacity from './pages/manufacturing/ProductionCapacity';

import Products from './pages/product/Products';
import PartnerWithUs from './pages/contact/PartnerWithUs';
import Contact from './pages/contact/Contact';

import Blog from './pages/blogs/Blog';
import BlogPost from './pages/blogs/BlogPost';

import FAQ from './pages/faq/FAQ';

import PrivacyPolicy from './pages/legal/PrivacyPolicy';
import TermsConditions from './pages/legal/TermsConditions';
import Careers from './pages/careers/Careers';
import JobDetail from './pages/careers/JobDetail';
import ProductDetail from './pages/product/ProductDetail';
import AppLaunch from './pages/applaunch/AppLaunch';

import NotFound from './pages/notfound/NotFound';

import AOS from 'aos';
import 'aos/dist/aos.css';
import { useEffect } from 'react';
import { useWebsiteBrand } from './lib/brand';

export default function App() {
  // name / logo / favicon from the admin; the counter re-renders the pages once they arrive
  useWebsiteBrand();

  useEffect(() => {
    AOS.init({
      duration: 1400,
      once: true,
      offset: 100,
    });
  }, []);

  return (
    <BrowserRouter>
      <ScrollToTop />
      <FloatingDock />
      <Routes>
        <Route path="/" element={<Layout />}>
          <Route index element={<Home />} />
          <Route path="about-bgr" element={<AboutBGR />} />

          <Route path="products" element={<Products />} />
          <Route path="products/:slug" element={<ProductDetail />} />

          <Route path="partner-with-us" element={<PartnerWithUs />} />
          <Route path="contact" element={<Contact />} />

          <Route path="blogs" element={<Blog />} />
          <Route path="insights/:slug" element={<BlogPost />} />

          <Route path="faq" element={<FAQ />} />

          <Route path="forging-cold-heading" element={<ForgingColdHeading />} />
          <Route path="thread-rolling-machining" element={<ThreadRollingMachining />} />
          <Route path="heat-treatment-plating" element={<HeatTreatmentPlating />} />
          <Route path="testing-inspection" element={<TestingInspection />} />
          <Route path="production-capacity" element={<ProductionCapacity />} />

          <Route path="privacy-policy" element={<PrivacyPolicy />} />
          <Route path="terms-and-conditions" element={<TermsConditions />} />
          <Route path="careers" element={<Careers />} />
          <Route path="careers/:id" element={<JobDetail />} />
          <Route path="applaunch" element={<AppLaunch />} />

          {/* pages the admin's "View on website" links point to: send them to the matching page of this website */}
          <Route path="about" element={<Navigate to="/about-bgr" replace />} />
          <Route path="industries" element={<Navigate to="/about-bgr" replace />} />
          <Route path="projects" element={<Navigate to="/about-bgr" replace />} />
          <Route path="projects/:slug" element={<Navigate to="/about-bgr" replace />} />
          <Route path="capabilities" element={<Navigate to="/forging-cold-heading" replace />} />
          <Route path="capabilities/:slug" element={<Navigate to="/forging-cold-heading" replace />} />
          <Route path="quality" element={<Navigate to="/testing-inspection" replace />} />
          <Route path="downloads" element={<Navigate to="/products" replace />} />
          <Route path="products-services" element={<Navigate to="/products" replace />} />
          <Route path="enquiry" element={<Navigate to="/contact" replace />} />
          <Route path="*" element={<NotFound />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
