import { useState } from "react";
import "./blogs-css/blogs-inner.css";

interface FaqItem {
    id: string;
    question: string;
    answer: string;
}

interface FaqSectionProps {
    faqData: FaqItem[];
    title?: string;
    highlight?: string;
}

export default function FaqSection({
    faqData,
    title = "Frequently Asked",
    highlight = "Question",
}: FaqSectionProps) {
    const [activeFaq, setActiveFaq] = useState<string>(
        faqData?.[0]?.id ?? ""
    );

    const toggleFaq = (id: string) => {
        setActiveFaq((prev: string) => (prev === id ? "" : id));
    };

    return (
        <section className="blogs-faq-section">
            <div className="container">
                <div className="section-header">
                    <h1>
                        {title} <span>{highlight}</span>
                    </h1>
                </div>

                <div className="row align-items-start">
                    <div className="col-lg-12">
                        <div className="accordion" id="blogsFaqAccordion">
                            {faqData.map((item: FaqItem) => (
                                <div className="accordion-item" key={item.id}>
                                    <h2 className="accordion-header">
                                        <button
                                            className={`accordion-button ${activeFaq === item.id
                                                    ? ""
                                                    : "collapsed"
                                                }`}
                                            type="button"
                                            onClick={() => toggleFaq(item.id)}
                                        >
                                            {item.question}
                                        </button>
                                    </h2>

                                    <div
                                        className={`accordion-collapse ${activeFaq === item.id ? "show" : ""
                                            }`}
                                    >
                                        <div className="accordion-body">
                                            {item.answer}
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
}