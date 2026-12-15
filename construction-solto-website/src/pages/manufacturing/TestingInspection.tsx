import ManufacturingTabs from './ManufacturingTabs';
import { SITE } from '../../config/site';
import './manufacturing-css/testing-inspection.css';

export default function TestingInspection() {
  return (
    <div className="testins-page">
      {/* Hero */}
      <section className="testins-hero">
        <div className="testins-hero-content">
          <h1>Testing &amp; Inspection</h1>
          <p>Every Batch Verified Before It Ships.</p>
        </div>
      </section>

      <ManufacturingTabs classPrefix="testins" />

      {/* Intro */}
      <section className="testins-section">
        <div className="container">
          <h1 className="testins-heading testins-heading--main">
            <span className="testins-text--green">Testing &amp;</span>
            <span className="testins-text--red"> Inspection</span>
          </h1>

          <p className="testins-lead">
            At {SITE.name}, quality is checked at every stage: incoming wire, forming, threading, heat treatment, plating and final packing. Our in-house laboratory tests fasteners to the mechanical requirements of ISO 898-1 property classes 4.6 to 12.9, and to A2 and A4 stainless grades, so the parts you receive perform as specified.
          </p>
        </div>
      </section>

      {/* Mechanical */}
      <section className="testins-section testins-section--white testins-section--gradient">
        <div className="container">
          <h2 className="testins-heading">
            <span className="testins-text--green">Mechanical Properties &amp;</span>
            <span className="testins-text--red"> Strength Verification</span>
          </h2>

          <p className="testins-subtitle">
            Destructive and non-destructive tests confirm that each lot meets its property class.
          </p>

          <div className="testins-grid">
            <div className="testins-grid-media">
              <img
                src="/bgr/photos/mold-10.jpg"
                alt="Mechanical testing"
                className="testins-img testins-img--rounded-br"
              />
            </div>
            <div className="testins-grid-content testins-grid-content--padded">
              <FeatureItem
                title="Tensile And Proof-Load Testing:"
                text="Universal Testing Machines Verify Tensile Strength, Yield And Proof Load On Full-Size Fasteners."
              />
              <FeatureItem
                title="Hardness Testing:"
                text="Rockwell And Vickers Testers Confirm Surface And Core Hardness For Each Heat-Treatment Batch."
              />
              <FeatureItem
                title="Torque-Tension Testing:"
                text="We Measure The Relationship Between Tightening Torque And Clamp Load To Support Reliable Assembly."
              />
              <FeatureItem
                title="Wedge And Impact Tests:"
                text="Additional Tests For Head Soundness And Toughness Are Available Where The Specification Requires Them."
              />
            </div>
          </div>
        </div>
      </section>

      {/* Dimensional and chemical */}
      <section className="testins-section">
        <div className="container">
          <h2 className="testins-heading">
            <span className="testins-text--green">Dimensional, Chemical &amp;</span>
            <span className="testins-text--red"> Corrosion Checks</span>
          </h2>

          <p className="testins-subtitle">
            From thread fit to coating life, these checks make sure fasteners are right in size, material and finish.
          </p>

          <div className="testins-grid testins-grid--reverse">
            <div className="testins-grid-content testins-grid-content--padded">
              <FeatureItem
                title="Thread Gauging:"
                text="Go / No-Go Ring And Plug Gauges Check Thread Fit To Tolerance Classes 6g And 6H."
              />
              <FeatureItem
                title="CMM And Profile Projection:"
                text="Coordinate Measuring And Optical Instruments Verify Head, Shank And Thread Geometry On Critical Parts."
              />
              <FeatureItem
                title="Spectro Analysis:"
                text="Optical Emission Spectrometer Analysis Confirms Raw Material Chemistry, Including Stainless A2 And A4 Grades."
              />
              <FeatureItem
                title="Salt-Spray Testing:"
                text="Neutral Salt-Spray Chambers Evaluate The Corrosion Resistance Of Plated And Galvanised Finishes."
              />
            </div>
            <div className="testins-grid-media">
              <img
                src="/bgr/photos/nuts-6.jpg"
                alt="Dimensional inspection"
                className="testins-img testins-img--rounded-bl"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Standards */}
      <section className="testins-section testins-section--white">
        <div className="container">
          <h2 className="testins-heading">
            <span className="testins-text--green">Standards We</span>
            <span className="testins-text--red"> Manufacture To</span>
          </h2>

          <p className="testins-subtitle">
            Our products are made to recognised national and international standards. Please contact us for the standard and grade you need.
          </p>

          <div className="testins-grid-content testins-grid-content--padded">
            <FeatureItem
              title="Mechanical Properties:"
              text="ISO 898-1 (Bolts, Screws And Studs), ISO 898-2 (Nuts), ASTM A193 And A307."
            />
            <FeatureItem
              title="Dimensions:"
              text="ISO 4014 / 4017 (Hex Bolts And Screws), ISO 4032 (Hex Nuts), DIN 933 / 934 / 125 And IS 1363 / 1364."
            />
            <FeatureItem
              title="Material Grades:"
              text="Carbon Steel Property Classes 4.6 To 12.9, And Stainless Steel A2 And A4."
            />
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
    <div className="testins-feature">
      <h4 className="testins-feature-title">{title}</h4>
      <p className="testins-feature-text">{text}</p>
    </div>
  );
}
