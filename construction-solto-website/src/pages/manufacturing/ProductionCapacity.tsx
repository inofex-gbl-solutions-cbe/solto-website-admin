import ManufacturingTabs from './ManufacturingTabs';
import { SITE } from '../../config/site';
import './manufacturing-css/production-capacity.css';

export default function ProductionCapacity() {
  return (
    <div className="procap-page">
      {/* Hero */}
      <section className="procap-hero">
        <div className="procap-hero-content">
          <h1>Production Capacity</h1>
          <p>High-Volume Fastener Manufacturing with Reliable Delivery.</p>
        </div>
      </section>

      <ManufacturingTabs classPrefix="procap" />

      {/* Intro */}
      <section className="procap-section">
        <div className="container">
          <h1 className="procap-heading procap-heading--main">
            <span className="procap-text--green">Production</span>
            <span className="procap-text--red"> Capacity</span>
          </h1>

          <p className="procap-lead">
            {SITE.name} combines forging, machining, heat treatment and finishing under one engineering-led operation, so we can supply fasteners in volume while keeping control of quality. From standard catalogue items to custom parts made to drawing, our capacity is planned to serve OEMs, EPC contractors, infrastructure projects and distributors.
          </p>
        </div>
      </section>

      {/* Industrial Strength */}
      <section className="procap-section procap-section--gradient">
        <div className="container">
          <h2 className="procap-heading">
            <span className="procap-text--green">Industrial Strength</span>
            <span className="procap-text--red"> And Output</span>
          </h2>

          <p className="procap-subtitle">
            Our plant is set up for high-volume runs as well as smaller special orders, without compromising on dimensions or strength.
          </p>

          <div className="procap-grid">
            <div className="procap-grid-media">
              <img
                src="/bgr/photos/mold-2.jpg"
                alt="Factory floor"
                className="procap-img procap-img--rounded-br"
              />
            </div>
            <div className="procap-grid-content">
              <FeatureItem
                title="400+ Tonnes Per Month:"
                text="Monthly Output Across Bolts, Nuts, Screws, Studs, Anchors, Pins And Washers."
              />
              <FeatureItem
                title="50+ Million Pieces Per Month:"
                text="High-Speed Cold Heading And Thread Rolling Lines Support Large Order Volumes."
              />
              <FeatureItem
                title="Sizes M3 To M64:"
                text="From Small Machine Screws To Heavy Structural And Anchor Bolts."
              />
              <FeatureItem
                title="Standard And Custom:"
                text="Catalogue Items Made To ISO, DIN, IS And ASTM Standards, Plus Special Parts Made To Your Drawing."
              />
            </div>
          </div>
        </div>
      </section>

      {/* Delivery */}
      <section className="procap-section procap-section--white">
        <div className="container">
          <h2 className="procap-heading">
            <span className="procap-text--green">Planned Supply</span>
            <span className="procap-text--red"> And Lead Times</span>
          </h2>

          <p className="procap-subtitle">
            Reliable delivery matters as much as quality. We plan production, stock and dispatch so your projects are not held up.
          </p>

          <div className="procap-grid procap-grid--reverse">
            <div className="procap-grid-content procap-grid-content--padded">
              <FeatureItem
                title="Ready Stock Of Common Items:"
                text="Frequently Used Sizes And Grades Are Stocked For Quick Dispatch."
              />
              <FeatureItem
                title="Typical Lead Times:"
                text="Standard Items Usually Ship Within Days; Custom And Plated Orders Are Quoted With A Firm Schedule At Enquiry."
              />
              <FeatureItem
                title="Flexible Capacity:"
                text="Additional Shifts And Machine Capacity Can Be Planned For Large Or Repeat Orders."
              />
              <FeatureItem
                title="Packing And Logistics:"
                text={`Bulk, Boxed And Kit Packing With Batch Labels. Contact ${SITE.email} For A Quotation.`}
              />
            </div>
            <div className="procap-grid-media">
              <img
                src="/bgr/photos/kits-3.jpg"
                alt="Packed fastener kits"
                className="procap-img procap-img--rounded-bl"
              />
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

interface FeatureItemProps {
  title: string;
  text: string;
}

// Reusable Feature Component
function FeatureItem({ title, text }: FeatureItemProps) {
  return (
    <div className="procap-feature">
      <h4 className="procap-feature-title">{title}</h4>
      <p className="procap-feature-text">{text}</p>
    </div>
  );
}
