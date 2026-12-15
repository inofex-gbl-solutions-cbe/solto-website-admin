import ManufacturingTabs from './ManufacturingTabs';
import { SITE } from '../../config/site';
import './manufacturing-css/indias-1st-insegment.css';

export default function Indias1stInSegment() {
  return (
    <div className="fsm-page">
      {/* Hero */}
      <section className="fsm-hero fsm-hero--segment">
        <div className="fsm-hero-content">
          <h1>Thread Rolling &amp; Machining</h1>
          <p>Accurate Threads and Finished Dimensions, Every Time.</p>
        </div>
      </section>

      <ManufacturingTabs classPrefix="fsm" />

      {/* Intro */}
      <section className="fsm-section">
        <div className="container">

          <h1 className="fsm-heading fsm-heading--main">
            <span className="fsm-text--green">Thread Rolling &amp;</span>
            <span className="fsm-text--red"> Machining</span>
          </h1>

          <p className="fsm-lead">
            After forming, {SITE.name} fasteners move to thread rolling and machining. Rolled threads are stronger than cut threads and give a smooth, accurate profile, while CNC turning, milling and tapping handle special parts and precision features. Threads are produced to tolerance class 6g for external and 6H for internal threads.
          </p>
        </div>
      </section>

      {/* Thread rolling */}
      <section className="fsm-section fsm-section--gradient">
        <div className="container">
          <h2 className="fsm-heading">
            <span className="fsm-text--green">Thread Rolling</span>
            <span className="fsm-text--red"> Technology</span>
          </h2>

          <p className="fsm-subtitle">
            Rolling displaces metal instead of cutting it, which work-hardens the thread and improves fatigue life.
          </p>

          <div className="fsm-grid">
            <div className="fsm-grid-media">
              <img
                src="/bgr/photos/mold-7.jpg"
                alt="CNC machining"
                className="fsm-img fsm-img--rounded-br"
              />
            </div>
            <div className="fsm-grid-content">
              <FeatureItem
                title="Flat-Die And Roller Rolling:"
                text="Automatic Thread Rollers Produce Metric And Inch Threads At High Speed With Repeatable Pitch Diameter."
              />
              <FeatureItem
                title="Stronger Threads:"
                text="Cold-Rolled Threads Have Continuous Grain Flow, Better Surface Finish And Higher Fatigue Resistance."
              />
              <FeatureItem
                title="Tolerance Class 6g / 6H:"
                text="External Threads Are Made To 6g And Internal Threads To 6H, Verified With Go / No-Go Gauges."
              />
              <FeatureItem
                title="Coarse And Fine Pitch:"
                text="Standard Coarse Threads As Well As Fine-Pitch Threads For Special Applications."
              />
              <FeatureItem
                title="Die Life Management:"
                text="Rolling Dies Are Tracked And Replaced Before Wear Affects Thread Form."
              />
            </div>
          </div>
        </div>
      </section>

      {/* CNC */}
      <section className="fsm-section">
        <div className="container">
          <h2 className="fsm-heading">
            <span className="fsm-text--green">CNC Turning,</span>
            <span className="fsm-text--red"> Milling And Tapping</span>
          </h2>

          <p className="fsm-subtitle">
            For special fasteners, long studs and precision components, CNC machines give us flexibility with tight control of dimensions.
          </p>

          <div className="fsm-grid fsm-grid--reverse">
            <div className="fsm-grid-content fsm-grid-content--padded">
              <FeatureItem
                title="CNC Turning:"
                text="Studs, Pins, Spacers And Custom Fasteners Are Turned To Drawing Dimensions In Small Or Medium Batches."
              />
              <FeatureItem
                title="Milling And Slotting:"
                text="Flats, Slots, Cross Holes And Drive Features Are Machined In A Single Setup Where Possible."
              />
              <FeatureItem
                title="Tapping:"
                text="Nuts And Internal Threads Are Tapped To 6H, With Regular Gauge Checks During The Run."
              />
            </div>
            <div className="fsm-grid-media">
              <img
                src="/bgr/photos/mold-5.jpg"
                alt="Precision machining"
                className="fsm-img fsm-img--rounded-bl"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Accuracy */}
      <section className="fsm-section fsm-section--gradient">
        <div className="container">
          <h2 className="fsm-heading">
            <span className="fsm-text--green">Built For</span>
            <span className="fsm-text--red"> Dimensional Accuracy</span>
          </h2>

          <p className="fsm-subtitle">
            Fasteners only work if they fit. Our process controls keep threads, heads and lengths consistent from the first piece to the last in a lot.
          </p>

          <div className="fsm-grid">
            <div className="fsm-grid-media">
              <img
                src="/bgr/photos/bolts-8.jpg"
                alt="Finished bolts"
                className="fsm-img fsm-img--rounded-br"
              />
            </div>
            <div className="fsm-grid-content fsm-grid-content--padded">
              <FeatureItem
                title="First-Piece Approval:"
                text="Every Setup Is Checked Against The Drawing Before Production Is Released."
              />
              <FeatureItem
                title="Gauge-Based Control:"
                text="Thread Ring And Plug Gauges, Micrometers And Calipers Are Used At The Machine And In The Lab."
              />
              <FeatureItem
                title="Standards-Based Dimensions:"
                text="Products Follow ISO, DIN, IS And ASTM Dimensional Standards, Or Your Own Drawing."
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
    <div className="fsm-feature">
      <h4 className="fsm-feature-title">{title}</h4>
      <p className="fsm-feature-text">{text}</p>
    </div>
  );
}
