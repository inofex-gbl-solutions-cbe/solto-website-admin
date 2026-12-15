import { BtnGhost, BtnPrimary, Wrap } from '../../components/corp/ui';

export default function NotFound() {
  return (
    <section className="relative overflow-hidden bg-navy pb-28 pt-44 text-white">
      <div className="bg-grid bg-grid-fade absolute inset-0" /><div className="glow-red absolute inset-0" />
      <Wrap className="relative text-center">
        <div className="font-display text-[110px] font-semibold leading-none text-white/15 sm:text-[160px]">404</div>
        <h1 className="mt-4 text-[34px] font-semibold sm:text-[44px]">This page could not be found</h1>
        <p className="mx-auto mt-4 max-w-lg text-white/65">The link may be out of date. Explore our capabilities or get in touch and we will help you find what you need.</p>
        <div className="mt-10 flex flex-wrap justify-center gap-3"><BtnPrimary to="/capabilities">Our capabilities</BtnPrimary><BtnGhost to="/contact" dark>Contact us</BtnGhost></div>
      </Wrap>
    </section>
  );
}
