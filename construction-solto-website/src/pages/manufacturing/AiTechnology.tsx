import ManufacturingTabs from './ManufacturingTabs';
import { SITE } from '../../config/site';
import './manufacturing-css/ai-technology.css';

export default function AiTechnology() {
  return (
    <div className="aitech-page">
      {/* Hero */}
      <section className="aitech-hero">
        <div className="aitech-hero-content">
          <h1>Heat Treatment &amp; Surface Finishing</h1>
          <p>Strength and Corrosion Protection Built In.</p>
        </div>
      </section>

      <ManufacturingTabs classPrefix="aitech" />

      {/* Intro */}
      <section className="aitech-section">
        <div className="container">
          <h1 className="aitech-heading aitech-heading--main">
            <span className="aitech-text--green">Heat Treatment &amp;</span>
            <span className="aitech-text--red"> Surface Finishing</span>
          </h1>

          <p className="aitech-lead">
            Heat treatment gives a fastener its mechanical strength, and surface finishing protects it in service. At {SITE.name}, hardening and tempering furnaces bring parts to the required property class, and a choice of coatings protects them against corrosion for the environment they will work in.
          </p>
        </div>
      </section>

      {/* Heat treatment */}
      <section className="aitech-section aitech-section--gradient">
        <div className="container">
          <h2 className="aitech-heading">
            <span className="aitech-text--green">Hardening</span>
            <span className="aitech-text--red"> And Tempering</span>
          </h2>

          <p className="aitech-subtitle">
            Controlled heating and quenching bring medium-carbon and alloy steel fasteners to property classes such as 8.8, 10.9 and 12.9.
          </p>

          <div className="aitech-grid">
            <div className="aitech-grid-media">
              <img
                src="/bgr/photos/mold-13.jpg"
                alt="Heat treatment furnace area"
                className="aitech-img aitech-img--rounded-br"
              />
            </div>
            <div className="aitech-grid-content aitech-grid-content--padded">
              <FeatureItem
                title="Continuous Hardening Furnaces:"
                text="Parts Pass Through Controlled-Atmosphere Furnaces, Then Are Quenched In Oil To Reach The Required Core Hardness."
              />
              <FeatureItem
                title="Tempering:"
                text="Tempering Restores Toughness And Sets The Final Strength To The Target Property Class."
              />
              <FeatureItem
                title="Temperature Control:"
                text="Furnace Temperatures And Belt Speeds Are Monitored And Recorded For Each Batch."
              />
              <FeatureItem
                title="Hardness Verification:"
                text="Samples From Every Batch Are Checked For Hardness, Decarburisation And Microstructure Before Release."
              />
            </div>
          </div>
        </div>
      </section>

      {/* Surface finishing */}
      <section className="aitech-section">
        <div className="container">
          <h2 className="aitech-heading">
            <span className="aitech-text--green">Plating, Galvanising</span>
            <span className="aitech-text--red"> And Surface Finishing</span>
          </h2>

          <p className="aitech-subtitle">
            The right finish depends on where the fastener is used. We offer a range of coatings and can advise on the best option for your application.
          </p>

          <div className="aitech-grid aitech-grid--reverse">
            <div className="aitech-grid-content aitech-grid-content--padded-lg">
              <FeatureItem
                title="Zinc And Zinc-Nickel Plating:"
                text="Electroplated Coatings With Clear, Yellow Or Black Passivates For General And Higher Corrosion Resistance."
              />
              <FeatureItem
                title="Hot-Dip Galvanising:"
                text="A Thick Zinc Coating For Structural, Outdoor And Marine-Side Applications."
              />
              <FeatureItem
                title="Black Oxide And Plain Oil:"
                text="Light Protective Finishes For Indoor Use And Machinery Assembly."
              />
              <FeatureItem
                title="Passivation For Stainless Steel:"
                text="A2 And A4 Stainless Fasteners Are Passivated To Restore The Protective Surface Layer."
              />
              <FeatureItem
                title="Hydrogen Embrittlement Relief:"
                text="High-Strength Parts Are Baked After Plating To Reduce The Risk Of Embrittlement."
              />
            </div>
            <div className="aitech-grid-media">
              <img
                src="/bgr/photos/bolts-10.jpg"
                alt="Plated bolts"
                className="aitech-img aitech-img--rounded-bl"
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
    <div className="aitech-feature">
      <h4 className="aitech-feature-title">{title}</h4>
      <p className="aitech-feature-text">{text}</p>
    </div>
  );
}
