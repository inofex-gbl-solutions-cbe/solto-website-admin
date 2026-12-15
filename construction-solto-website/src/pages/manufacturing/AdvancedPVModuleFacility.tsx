import ManufacturingTabs from './ManufacturingTabs';
import { SITE } from '../../config/site';
import './manufacturing-css/advanced-pv-module-facility.css';

export default function AdvancedPVModuleFacility() {
  return (
    <div className="adpvm-page">
      {/* Hero */}
      <section className="adpvm-hero">
        <div className="adpvm-hero-content">
          <h1>Forging &amp; Cold Heading</h1>
          <p>Precision Forming for Strong, Consistent Fasteners</p>
        </div>
      </section>
      <ManufacturingTabs classPrefix="adpvm" />

      {/* Intro */}
      <section className="adpvm-section">
        <div className="container">

          <h1 className="adpvm-heading adpvm-heading--main">
            <span className="adpvm-text--green">Forging &amp;</span>
            <span className="adpvm-text--red"> Cold Heading</span>
          </h1>

          <p className="adpvm-lead">
            {SITE.name} forms fasteners the way high-strength parts should be made: by cold forging. Wire is drawn, annealed and then headed in multi-station machines, so the grain flow follows the shape of the part. The result is bolts, nuts, screws, studs and pins with better strength, tighter dimensions and very little material waste.
          </p>
        </div>
      </section>

      {/* Cold heading */}
      <section className="adpvm-section adpvm-section--alt">
        <div className="container">
          <h2 className="adpvm-heading">
            <span className="adpvm-text--green">The Core Of Fastener</span>{' '}
            <span className="adpvm-text--red">Forming.</span>
          </h2>

          <p className="adpvm-subtitle">
            Our forming shop covers the full size range from M3 to M64, with machines and tooling matched to each product family.
          </p>

          <div className="adpvm-grid">
            <div className="adpvm-grid-media">
              <img
                src="/bgr/photos/mold-11.jpg"
                alt="Cold heading machinery"
                className="adpvm-img adpvm-img--rounded-br"
              />
            </div>
            <div className="adpvm-grid-content">
              <FeatureItem
                title="Multi-Station Cold Headers:"
                text="Two-, Three- And Four-Die Headers Form Heads, Flanges And Drives In A Single Automatic Cycle."
              />
              <FeatureItem
                title="Wire Drawing & Annealing:"
                text="Rod Is Cleaned, Drawn To Size And Spheroidise Annealed To Give The Right Ductility For Forming."
              />
              <FeatureItem
                title="Wide Size Range:"
                text="Standard And Special Fasteners From M3 Up To M64, In Carbon Steel, Alloy Steel And Stainless Grades."
              />
              <FeatureItem
                title="Better Grain Flow:"
                text="Cold Forming Keeps The Metal Fibres Continuous Through The Head And Shank, Improving Fatigue Strength."
              />
              <FeatureItem
                title="Low Material Waste:"
                text="Near-Net-Shape Forming Uses Raw Material Efficiently Compared To Cutting Parts From Bar."
              />
            </div>
          </div>
        </div>
      </section>

      {/* Tooling */}
      <section className="adpvm-section">
        <div className="container">
          <h2 className="adpvm-heading">
            <span className="adpvm-text--green">Hot Forging, Tooling</span>{' '}
            <span className="adpvm-text--red">And Dies</span>
          </h2>

          <p className="adpvm-subtitle">
            Larger and special-shape parts are hot forged, and our tooling discipline keeps every batch within drawing tolerance.
          </p>

          <div className="adpvm-grid adpvm-grid--reverse">
            <div className="adpvm-grid-media">
              <img
                src="/bgr/photos/mold-14.jpg"
                alt="Forging dies and tooling"
                className="adpvm-img adpvm-img--rounded-bl"
              />
            </div>
            <div className="adpvm-grid-content">
              <FeatureItem
                title="Hot Forging For Large Sizes:"
                text="Heavy Bolts, Studs And Anchors Are Forged From Heated Bar To Hold Shape And Strength."
              />
              <FeatureItem
                title="Die Design And Care:"
                text="Dies And Punches Are Designed, Inspected And Reconditioned To Maintain Head Height And Concentricity."
              />
              <FeatureItem
                title="In-Process Checks:"
                text="Operators Sample Head Dimensions, Shank Diameter And Length At Set Intervals During Every Run."
              />
              <FeatureItem
                title="Special Shapes:"
                text="Custom Heads, Flanged Forms, Pins And Anchors Can Be Formed To Customer Drawings."
              />
              <FeatureItem
                title="Traceable Batches:"
                text="Each Lot Is Linked To Its Wire Heat Number So Quality Records Can Be Traced Back To The Raw Material."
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
    <div className="adpvm-feature">
      <h4 className="adpvm-feature-title">{title}</h4>
      <p className="adpvm-feature-text">{text}</p>
    </div>
  );
}
