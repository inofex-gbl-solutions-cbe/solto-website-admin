import { useState } from 'react';
import './faq.css';

const faqData = [
  {
    id: 'item1',
    question: "1. What is the minimum order quantity (MOQ)?",
    answer: "MOQ depends on the product and size. Standard catalogue fasteners can often be supplied in small lots, while special or made-to-drawing parts usually have a higher minimum. Send us your requirement and we will confirm the quantity."
  },
  {
    id: 'item2',
    question: "2. Can you make custom or special fasteners to my drawing?",
    answer: "Yes. Share a drawing or a sample with the dimensions, material, property class, thread and finish. We will review it and confirm feasibility, tooling needs, pricing and lead time."
  },
  {
    id: 'item3',
    question: "3. Which materials and grades do you offer?",
    answer: "We work with carbon steel, alloy steel and stainless steel (A2 and A4). Metric property classes such as 4.6, 8.8, 10.9 and 12.9 are available, depending on the product type. Please confirm the exact grade needed for your application."
  },
  {
    id: 'item4',
    question: "4. What plating and coating options are available?",
    answer: "Common finishes include zinc plating, hot-dip galvanising and black oxide, as well as plain (oiled) finish. The right choice depends on your environment and thread fit, and our team can advise."
  },
  {
    id: 'item5',
    question: "5. Do you provide test certificates and MTCs?",
    answer: "Material test certificates (MTC) and product test reports can be provided on request. Please mention the certificate requirement when ordering so that it can be arranged with the lot."
  },
  {
    id: 'item6',
    question: "6. What is the typical lead time?",
    answer: "Lead time depends on the product, quantity and finish. Stocked items ship sooner, while custom parts and plated or galvanised lots take longer. We confirm the lead time in our quotation."
  },
  {
    id: 'item7',
    question: "7. Do you supply in bulk and for export?",
    answer: "Yes. We can supply bulk quantities for projects and OEM requirements, and can discuss packing and documentation for export shipments. Contact us with destination and quantity details."
  },
  {
    id: 'item8',
    question: "8. Can I order online?",
    answer: "Yes. You can browse and order standard products through our online store, linked from the website. For bulk, custom or project orders, send an enquiry and our team will respond with a quotation."
  }
];

export default function FAQ() {
  const [activeItem, setActiveItem] = useState('item1');

  const toggleItem = (id: string) => {
    setActiveItem(prev => prev === id ? '' : id);
  };

  return (
    <div className="faq-content">
      {/* Banner */}
      <div className="banner">
        <div className="banner-text">
          <h1 className="banner-h1">Fastener Questions, Answered Simply</h1>
          <p className="banner-p">From order quantities to certificates, here is what buyers ask us most.</p>
        </div>
      </div>

      {/* FAQ Section */}
      <section className="faq-section">
        <div className="container">
          <div className="row">
            <div className="accordion col-lg-8" id="faqAccordion">
              {faqData.map(item => (
                <div className="accordion-item" key={item.id}>
                  <h2 className="accordion-header">
                    <button
                      className={`accordion-button ${activeItem === item.id ? '' : 'collapsed'}`}
                      type="button"
                      onClick={() => toggleItem(item.id)}
                      aria-expanded={activeItem === item.id}
                      aria-controls={item.id}
                    >
                      {item.question}
                    </button>
                  </h2>
                  <div className={`accordion-collapse ${activeItem === item.id ? 'show' : ''}`}>
                    <div className="accordion-body">
                      {item.answer}
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div className="img-section">
              <div className="faq-image">
                <img src="/bgr/photos/bolts-8.jpg" alt="FAQ" className="img" />
                <img src="/bgr/photos/nuts-6.jpg" alt="FAQ" className="img" />
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}