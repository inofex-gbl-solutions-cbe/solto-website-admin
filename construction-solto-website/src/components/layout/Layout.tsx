import { Outlet, useLocation } from 'react-router-dom';
import Header from './Header';
import Footer from './Footer';
import Seo from "../seo/Seo";
import useScrollReveal from '../../useScrollReveal';
import useMotion from '../../motion/useMotion';

export default function Layout() {
  const { pathname } = useLocation();
  useScrollReveal();
  useMotion();
  return (
    <>
      <Header />
      <main>
        <Seo />
        <div key={pathname} className="page-fade">
          <Outlet />
        </div>
      </main>
      <Footer />
    </>
  );
}
