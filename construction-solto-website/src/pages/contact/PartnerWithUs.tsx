import { useState } from 'react';
import type { FormEvent } from 'react';
import { SITE, pub } from '../../config/site';
import SuccessCard from '../../components/success/SuccessCard';
import './css/contact.css';
import './css/partner-with-us.css';

const TYPES = ['Distributor', 'OEM', 'Bulk Buyer', 'Exporter'];

const benefits = [
  { title: 'Competitive Bulk Pricing', desc: 'Volume-based pricing for distributors, OEMs and bulk buyers.' },
  { title: 'Wide Product Range', desc: 'Bolts, nuts, washers, screws, studs, anchors and pins in standard and custom specifications.' },
  { title: 'Consistent Quality', desc: 'Manufactured to recognised standards with documented inspection and batch traceability.' },
  { title: 'Reliable Supply', desc: 'Planned production and on-time dispatch to keep your stock and assembly lines moving.' },
  { title: 'Custom Manufacturing', desc: 'Special fasteners made to your drawings, grades and finishes.' },
  { title: 'Dedicated Support', desc: 'A single point of contact for quotes, orders and technical queries.' },
];

interface FormState {
  name: string;
  company: string;
  gst: string;
  city: string;
  type: string;
  requirement: string;
  message: string;
  email: string;
  phone: string;
  website: string; // honeypot
}

const initial: FormState = {
  name: '', company: '', gst: '', city: '', type: TYPES[0], requirement: '', message: '', email: '', phone: '', website: '',
};

export default function PartnerWithUs() {
  const [form, setForm] = useState<FormState>(initial);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [status, setStatus] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const onChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setForm((f) => ({ ...f, [name]: value }));
    setErrors((er) => ({ ...er, [name]: '' }));
  };

  const validate = () => {
    const er: Record<string, string> = {};
    if (!form.name.trim()) er.name = 'Name is required';
    if (!form.company.trim()) er.company = 'Company is required';
    if (!/^\S+@\S+\.\S+$/.test(form.email.trim())) er.email = 'Enter a valid email';
    if (!/^[+\d][\d\s-]{6,}$/.test(form.phone.trim())) er.phone = 'Enter a valid phone number';
    if (!form.city.trim()) er.city = 'City is required';
    setErrors(er);
    return Object.keys(er).length === 0;
  };

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setStatus(null);
    if (form.website) return;
    if (!validate()) return;
    setSubmitting(true);
    try {
      const message = [
        `Company: ${form.company.trim()}`,
        `GST No.: ${form.gst.trim() || '-'}`,
        `City: ${form.city.trim()}`,
        `Type: ${form.type}`,
        `Monthly requirement: ${form.requirement.trim() || '-'}`,
        '',
        form.message.trim(),
      ].join('\n');
      const res = await fetch(pub(`/enquiries`), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: form.name.trim(),
          email: form.email.trim(),
          phone: form.phone.trim(),
          subject: `Partner enquiry: ${form.type}`,
          message,
        }),
      });
      if (!res.ok) throw new Error(`Server error ${res.status}`);
      setStatus({ type: 'success', text: 'Thank you! Our team will review your details and get in touch shortly.' });
      setForm(initial);
    } catch {
      setStatus({ type: 'error', text: `Sorry, we could not submit your request. Please try again or email ${SITE.email}.` });
    } finally {
      setSubmitting(false);
    }
  };

  const field = (name: keyof FormState, label: string, required = false, type = 'text') => (
    <div className="contact-modern-field">
      <label className="contact-modern-label" htmlFor={`p-${name}`}>
        {label}
        {required && <span className="req">*</span>}
      </label>
      <input
        id={`p-${name}`}
        name={name}
        type={type}
        className={`contact-modern-input${errors[name] ? ' contact-modern-input--error' : ''}`}
        value={form[name]}
        onChange={onChange}
      />
      {errors[name] && <span className="contact-error">{errors[name]}</span>}
    </div>
  );

  return (
    <div className="partner-page">
      <div className="partner-banner">
        <div className="partner-banner-overlay" />
        <div className="partner-banner-text">
          <h1>Partner With Us</h1>
          <p className="partner-banner-p">Become a distributor or bulk buyer of {SITE.name} fasteners</p>
        </div>
      </div>

      <section className="partner-features-section">
        <div className="partner-features-inner">
          <h2 className="partner-features-title">
            <span className="text-green">Why Partner</span> <span className="text-red">With Us</span>
          </h2>
          <p className="partner-features-subtitle">
            Whether you distribute, build or export, we supply fasteners you can rely on.
          </p>
          <div className="partner-features-grid">
            {benefits.map((b) => (
              <div className="partner-feature-card" key={b.title}>
                <h3 className="partner-feature-card-title">{b.title}</h3>
                <p className="partner-feature-card-desc">{b.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="contact-modern-section">
        <div className="contact-modern-inner">
          <h2 className="contact-modern-title">
            <span className="text-green">Partner</span> <span className="text-red">Enquiry</span>
          </h2>
          <p className="contact-modern-subtitle">Tell us about your business and requirement.</p>

          {status?.type === 'error' && (
            <div className="contact-toast-box contact-toast-error" role="alert" style={{ position: 'static', margin: '0 auto 24px', maxWidth: 700 }}>
              <span className="contact-toast-message">{status.text}</span>
            </div>
          )}

          {status?.type === 'success' ? (
            <SuccessCard title="Request received!" text="Thank you for your interest in partnering with us. Our team will review your details and get in touch shortly." resetLabel="Send another request" onReset={() => setStatus(null)} />
          ) : (
          <form className="contact-modern-form" onSubmit={onSubmit} noValidate>
            <div className="contact-modern-grid contact-modern-grid-2">
              {field('name', 'Full Name', true)}
              {field('company', 'Company', true)}
            </div>
            <div className="contact-modern-grid contact-modern-grid-2">
              {field('email', 'Email', true, 'email')}
              {field('phone', 'Phone', true, 'tel')}
            </div>
            <div className="contact-modern-grid contact-modern-grid-2">
              {field('gst', 'GST No.')}
              {field('city', 'City', true)}
            </div>
            <div className="contact-modern-grid contact-modern-grid-2">
              <div className="contact-modern-field">
                <label className="contact-modern-label" htmlFor="p-type">Partner Type</label>
                <select id="p-type" name="type" className="contact-modern-select" value={form.type} onChange={onChange}>
                  {TYPES.map((t) => (
                    <option key={t} value={t}>{t}</option>
                  ))}
                </select>
              </div>
              {field('requirement', 'Monthly Requirement (e.g. 5 tonnes / 50,000 pcs)')}
            </div>
            <div className="contact-modern-grid">
              <div className="contact-modern-field">
                <label className="contact-modern-label" htmlFor="p-message">Message</label>
                <textarea id="p-message" name="message" rows={4} className="contact-modern-textarea" value={form.message} onChange={onChange} />
              </div>
            </div>

            {/* honeypot */}
            <div style={{ position: 'absolute', left: '-9999px', height: 0, overflow: 'hidden' }} aria-hidden="true">
              <label htmlFor="p-website">Website</label>
              <input id="p-website" name="website" type="text" tabIndex={-1} autoComplete="off" value={form.website} onChange={onChange} />
            </div>

            <div className="contact-modern-actions">
              <button type="submit" className="contact-modern-submit" disabled={submitting}>
                {submitting ? 'Submitting...' : 'Submit Enquiry'}
              </button>
            </div>
          </form>
          )}
        </div>
      </section>
    </div>
  );
}
