import { Outlet, useLocation } from 'react-router-dom';
import Header from './Header';
import Footer from './Footer';
import ContactDock from './ContactDock';
import { useContent } from '../../lib/content';
import Seo from '../seo/Seo';
import useScrollReveal from '../../useScrollReveal';

export default function Layout() {
  const { pathname } = useLocation();
  useScrollReveal();
  useContent(); // re-render once contact numbers arrive
  return (
    <>
      <Header />
      <main>
        <Seo />
        <div key={pathname} className="page-fade"><Outlet /></div>
      </main>
      <Footer />
      <ContactDock />
    </>
  );
}
