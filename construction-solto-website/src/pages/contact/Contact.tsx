import { useState } from 'react';
import type { FormEvent } from 'react';
import { SITE, pub } from '../../config/site';
import SuccessCard from '../../components/success/SuccessCard';
import './css/contact.css';

interface FormState {
  name: string;
  email: string;
  phone: string;
  company: string;
  subject: string;
  message: string;
  website: string; // honeypot
}

const initial: FormState = { name: '', email: '', phone: '', company: '', subject: '', message: '', website: '' };

export default function Contact() {
  const [form, setForm] = useState<FormState>(initial);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [status, setStatus] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const onChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setForm((f) => ({ ...f, [name]: value }));
    setErrors((er) => ({ ...er, [name]: '' }));
  };

  const validate = () => {
    const er: Record<string, string> = {};
    if (!form.name.trim()) er.name = 'Name is required';
    if (!/^\S+@\S+\.\S+$/.test(form.email.trim())) er.email = 'Enter a valid email';
    if (!/^[+\d][\d\s-]{6,}$/.test(form.phone.trim())) er.phone = 'Enter a valid phone number';
    if (!form.subject.trim()) er.subject = 'Please tell us the product or subject';
    if (!form.message.trim()) er.message = 'Message is required';
    setErrors(er);
    return Object.keys(er).length === 0;
  };

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setStatus(null);
    if (form.website) return; // bot
    if (!validate()) return;
    setSubmitting(true);
    try {
      const message = form.company.trim() ? `Company: ${form.company.trim()}\n\n${form.message.trim()}` : form.message.trim();
      const res = await fetch(pub(`/enquiries`), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: form.name.trim(),
          email: form.email.trim(),
          phone: form.phone.trim(),
          subject: form.subject.trim(),
          message,
        }),
      });
      if (!res.ok) throw new Error(`Server error ${res.status}`);
      setStatus({ type: 'success', text: 'Thank you! Your enquiry has been sent. Our team will contact you shortly.' });
      setForm(initial);
    } catch {
      setStatus({
        type: 'error',
        text: `Sorry, we could not send your enquiry. Please try again or email us at ${SITE.email}.`,
      });
    } finally {
      setSubmitting(false);
    }
  };

  const field = (name: keyof FormState, label: string, required = false, type = 'text') => (
    <div className="contact-modern-field">
      <label className="contact-modern-label" htmlFor={`c-${name}`}>
        {label}
        {required && <span className="req">*</span>}
      </label>
      <input
        id={`c-${name}`}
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
    <div className="contact-page">
      <div className="contact-banner">
        <div className="contact-banner-overlay" />
        <div className="contact-banner-text">
          <h1 className="contact-banner-h1">Contact {SITE.name}</h1>
          <p className="contact-banner-p">Send us your fastener requirement and we will respond with a quote.</p>
        </div>
      </div>

      <section className="contact-details-section">
        <div className="cd-grid">
          <div className="cd-card">
            <p className="cd-card-label">Address</p>
            <p className="cd-card-address">{SITE.address}</p>
          </div>
          <div className="cd-card">
            <p className="cd-card-label">Phone</p>
            <p className="cd-card-address">
              <a href={SITE.phoneHref}>{SITE.phone}</a>
            </p>
            <p className="cd-card-address">
              <a href={`https://wa.me/${SITE.whatsapp}`} target="_blank" rel="noopener noreferrer">
                Chat on WhatsApp
              </a>
            </p>
          </div>
          <div className="cd-card">
            <p className="cd-card-label">Email</p>
            <p className="cd-card-address">
              <a href={`mailto:${SITE.email}`}>{SITE.email}</a>
            </p>
          </div>
        </div>
      </section>

      <section className="contact-modern-section">
        <div className="contact-modern-inner">
          <h2 className="contact-modern-title">
            <span className="text-green">Send an</span> <span className="text-red">Enquiry</span>
          </h2>
          <p className="contact-modern-subtitle">Tell us what you need - product, size, grade, finish and quantity.</p>

          {status?.type === 'error' && (
            <div className="contact-toast-box contact-toast-error" role="alert" style={{ position: 'static', margin: '0 auto 24px', maxWidth: 700 }}>
              <span className="contact-toast-message">{status.text}</span>
            </div>
          )}

          {status?.type === 'success' ? (
            <SuccessCard title="Enquiry sent!" text="Thank you for reaching out. Our team will review your requirement and get back to you shortly." resetLabel="Send another enquiry" onReset={() => setStatus(null)} />
          ) : (
          <form className="contact-modern-form" onSubmit={onSubmit} noValidate>
            <div className="contact-modern-grid contact-modern-grid-2">
              {field('name', 'Full Name', true)}
              {field('company', 'Company')}
            </div>
            <div className="contact-modern-grid contact-modern-grid-2">
              {field('email', 'Email', true, 'email')}
              {field('phone', 'Phone', true, 'tel')}
            </div>
            <div className="contact-modern-grid">
              {field('subject', 'Subject / Product Interest', true)}
            </div>
            <div className="contact-modern-grid">
              <div className="contact-modern-field">
                <label className="contact-modern-label" htmlFor="c-message">
                  Message<span className="req">*</span>
                </label>
                <textarea
                  id="c-message"
                  name="message"
                  rows={5}
                  className={`contact-modern-textarea${errors.message ? ' contact-modern-textarea--error' : ''}`}
                  value={form.message}
                  onChange={onChange}
                />
                {errors.message && <span className="contact-error">{errors.message}</span>}
              </div>
            </div>

            {/* honeypot */}
            <div style={{ position: 'absolute', left: '-9999px', height: 0, overflow: 'hidden' }} aria-hidden="true">
              <label htmlFor="c-website">Website</label>
              <input id="c-website" name="website" type="text" tabIndex={-1} autoComplete="off" value={form.website} onChange={onChange} />
            </div>

            <div className="contact-modern-actions">
              <button type="submit" className="contact-modern-submit" disabled={submitting}>
                {submitting ? 'Sending...' : 'Send Enquiry'}
              </button>
            </div>
          </form>
          )}
        </div>
      </section>
    </div>
  );
}
