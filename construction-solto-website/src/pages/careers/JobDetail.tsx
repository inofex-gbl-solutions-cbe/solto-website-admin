import { useEffect, useRef, useState } from 'react';
import type { FormEvent } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, CheckCircle2, XCircle, Briefcase, Clock, IndianRupee, MapPin, CalendarDays } from 'lucide-react';
import { SITE, pub } from '../../config/site';
import { looksLikeHtml, sanitizeHtml } from '../../lib/html';
import type { ApiJob } from './Careers';
import './css/careers.css';
import '../contact/css/contact.css';

const initial = {
  fullName: '', email: '', phone: '', totalExperience: '', currentCtc: '', expectedCtc: '', noticePeriod: '',
  portfolioLink: '', coverNote: '', website: '',
};
const MAX = 5 * 1024 * 1024;

export default function JobDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [job, setJob] = useState<ApiJob | null>(null);
  const [state, setState] = useState<'loading' | 'ready' | 'missing'>('loading');
  const [form, setForm] = useState(initial);
  const [file, setFile] = useState<File | null>(null);
  const [portfolio, setPortfolio] = useState<File | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [progress, setProgress] = useState<number | null>(null);
  const [status, setStatus] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const portfolioRef = useRef<HTMLInputElement>(null);
  const formTop = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setState('loading');
    fetch(pub(`/jobs/${id}`))
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then((j) => { setJob(j); setState('ready'); })
      .catch(() => setState('missing'));
  }, [id]);

  const onChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name } = e.target;
    let value = e.target.value;
    if (name === 'phone') value = value.replace(/\D/g, '').slice(0, 10); // mobile number: digits only, max 10
    setForm((f) => ({ ...f, [name]: value }));
    setErrors((er) => ({ ...er, [name]: '' }));
  };

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setStatus(null);
    if (form.website) return; // honeypot
    const er: Record<string, string> = {};
    if (!form.fullName.trim()) er.fullName = 'Name is required';
    if (!/^\S+@\S+\.\S+$/.test(form.email.trim())) er.email = 'Enter a valid email';
    if (!/^\d{10}$/.test(form.phone)) er.phone = 'Enter a valid 10-digit mobile number';
    if (!form.totalExperience.trim()) er.totalExperience = 'Total experience is required';
    if (!form.noticePeriod.trim()) er.noticePeriod = 'Notice period is required';
    if (!form.currentCtc.trim()) er.currentCtc = 'Current salary is required';
    if (!form.expectedCtc.trim()) er.expectedCtc = 'Expected salary is required';
    if (!file) er.resume = 'Please attach your resume (PDF / DOC)';
    else if (file.size > MAX) er.resume = 'Resume must be 5 MB or smaller';
    else if (!/\.(pdf|docx?)$/i.test(file.name)) er.resume = 'Only PDF, DOC or DOCX files are accepted';
    if (portfolio) {
      if (portfolio.size > MAX) er.portfolio = 'Portfolio must be 5 MB or smaller';
      else if (!/\.(pdf|docx?)$/i.test(portfolio.name)) er.portfolio = 'Only PDF, DOC or DOCX files are accepted';
    }
    setErrors(er);
    if (Object.keys(er).length) return;

    setSubmitting(true);
    try {
      const fd = new FormData();
      fd.append('fullName', form.fullName.trim());
      fd.append('email', form.email.trim());
      fd.append('phone', form.phone);
      (['totalExperience', 'currentCtc', 'expectedCtc', 'noticePeriod', 'portfolioLink', 'coverNote'] as const).forEach((k) => form[k].trim() && fd.append(k, form[k].trim()));
      fd.append('resume', file as File);
      if (portfolio) fd.append('portfolio', portfolio);
      // XHR instead of fetch so the button can show how much of the resume has been sent
      setProgress(0);
      const res = await new Promise<{ status: number; body: string }>((resolve, reject) => {
        const xhr = new XMLHttpRequest();
        xhr.open('POST', pub(`/jobs/${id}/apply`));
        xhr.upload.onprogress = (e) => { if (e.lengthComputable) setProgress(Math.round((e.loaded / e.total) * 100)); };
        xhr.onload = () => resolve({ status: xhr.status, body: xhr.responseText });
        xhr.onerror = () => reject(new Error('Failed to fetch'));
        xhr.send(fd);
      });
      if (res.status < 200 || res.status >= 300) {
        let msg = '';
        try { const j = JSON.parse(res.body); msg = Array.isArray(j?.message) ? j.message.join(', ') : j?.message || ''; } catch { /* not JSON */ }
        throw new Error(msg || `Server error ${res.status}`);
      }
      setStatus({ type: 'success', text: 'Your application has been submitted. Our HR team will be in touch.' });
      setForm(initial);
      setFile(null);
      setPortfolio(null);
      if (fileRef.current) fileRef.current.value = '';
      if (portfolioRef.current) portfolioRef.current.value = '';
      requestAnimationFrame(() => formTop.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }));
    } catch (x: any) {
      const detail = x?.message && !/^Server error|Failed to fetch/.test(x.message) ? `${x.message}. ` : '';
      setStatus({ type: 'error', text: `${detail}Sorry, we could not submit your application. Please try again or email your CV to ${SITE.email}.` });
    } finally {
      setSubmitting(false);
    }
  };

  const err = (k: string) => errors[k] && <span className="contact-error">{errors[k]}</span>;
  const field = (name: keyof typeof initial, label: string, opts: { required?: boolean; placeholder?: string; type?: string; inputMode?: 'numeric'; maxLength?: number } = {}) => (
    <div className="contact-modern-field">
      <label className="contact-modern-label" htmlFor={`jd-${name}`}>{label}{opts.required && <span className="req">*</span>}</label>
      <input id={`jd-${name}`} name={name} type={opts.type || 'text'} inputMode={opts.inputMode} maxLength={opts.maxLength} placeholder={opts.placeholder} className="contact-modern-input" value={form[name]} onChange={onChange} />
      {err(name)}
    </div>
  );

  const words = (job?.title || '').split(' ');
  const first = words.shift();

  return (
    <div className="careers-page">
      <div className="careers-banner">
        <div className="careers-banner-overlay" />
        <div className="careers-banner-text">
          <h1 className="careers-banner-h1">Your next chapter starts here</h1>
          <p className="careers-banner-p">Apply today and build your future with {SITE.name}</p>
        </div>
      </div>

      <section className="jd-section">
        <div className="jd-wrap">
          <Link to="/careers" className="jd-back"><ArrowLeft size={16} /> Back to careers</Link>

          {state === 'loading' && <div className="jd-card"><p>Loading…</p></div>}
          {state === 'missing' && (
            <div className="jd-card">
              <h2 className="jd-title">This position is <span>no longer open</span></h2>
              <p style={{ marginTop: 12 }}>The job may have been filled or closed. See our other openings.</p>
              <Link to="/careers" className="jc-apply" style={{ marginTop: 20 }}>View all openings</Link>
            </div>
          )}

          {state === 'ready' && job && (
            <div className="jd-card">
              {job.urgent && <span className="urgent-ribbon">Urgent hiring</span>}
              <h2 className="jd-title">{first} <span>{words.join(' ')}</span></h2>
              <div className="jd-meta">
                {job.location && <span><MapPin size={17} /> {job.location}</span>}
                {job.experience && <span><Clock size={17} /> {job.experience}</span>}
                {job.jobType && <span><Briefcase size={17} /> {job.jobType}</span>}
                {job.salaryRange && <span><IndianRupee size={17} /> {job.salaryRange}</span>}
                {job.lastDate && <span><CalendarDays size={17} /> Apply by {new Date(job.lastDate).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}</span>}
              </div>
              <hr className="jd-hr" />

              <h3 className="jd-h3">Job Description :</h3>
              {looksLikeHtml(job.description || '')
                ? <div className="job-rich" dangerouslySetInnerHTML={{ __html: sanitizeHtml(job.description || '') }} />
                : <p style={{ whiteSpace: 'pre-line', lineHeight: 1.65 }}>{job.description}</p>}

              {job.skills && job.skills.length > 0 && (
                <>
                  <h3 className="jd-h3" style={{ marginTop: 28 }}>Required Skills :</h3>
                  <ul className="job-rich" style={{ listStyle: 'disc', paddingLeft: '1.4rem' }}>
                    {job.skills.map((s) => <li key={s}>{s}</li>)}
                  </ul>
                </>
              )}

              <hr className="jd-hr" style={{ margin: '36px 0 28px' }} />

              <div ref={formTop} style={{ scrollMarginTop: 120 }}>
                <h3 className="jd-form-title">Submit Application</h3>
                <p className="jd-form-sub">Complete all fields below. Upload your resume and our team will get in touch.</p>

                {status?.type === 'success' ? (
                  <div className="apply-done" role="status">
                    <CheckCircle2 size={56} className="apply-ico ok" />
                    <h3>Thank you, your application is in!</h3>
                    <p>{status.text}</p>
                    <div className="apply-done-actions">
                      <button type="button" className="jc-apply" style={{ border: 0, cursor: 'pointer' }} onClick={() => navigate('/careers')}>Back to careers</button>
                      <button type="button" className="jd-cancel" onClick={() => setStatus(null)}>Apply again</button>
                    </div>
                  </div>
                ) : (
                <form className="contact-modern-form" onSubmit={onSubmit} noValidate>
                  <div className="contact-modern-grid contact-modern-grid-2">
                    {field('fullName', 'Full name', { required: true, placeholder: 'Full name' })}
                    {field('email', 'Email address', { required: true, type: 'email', placeholder: 'Email address' })}
                    {field('phone', 'Phone number', { required: true, type: 'tel', inputMode: 'numeric', maxLength: 10, placeholder: '10-digit mobile number' })}
                    {field('totalExperience', 'Total experience', { required: true, placeholder: 'e.g. 3+ years / Fresher' })}
                    {field('currentCtc', 'Current salary (CTC)', { required: true, placeholder: 'e.g. 4.5 LPA' })}
                    {field('expectedCtc', 'Expected salary (CTC)', { required: true, placeholder: 'e.g. 6 LPA' })}
                    {field('noticePeriod', 'Notice period', { required: true, placeholder: 'e.g. Immediate, 15 days, 1 month' })}
                    {field('portfolioLink', 'Portfolio link (optional)', { type: 'url', placeholder: 'https://…' })}
                    <div className="contact-modern-field">
                      <label className="contact-modern-label" htmlFor="jd-resume">Upload resume (PDF, DOC, DOCX)<span className="req">*</span></label>
                      <input id="jd-resume" ref={fileRef} type="file" accept=".pdf,.doc,.docx" className="contact-modern-input" style={{ paddingTop: 12 }}
                        onChange={(e) => { setFile(e.target.files?.[0] || null); setErrors((x) => ({ ...x, resume: '' })); }} />
                      {err('resume')}
                    </div>
                    <div className="contact-modern-field">
                      <label className="contact-modern-label" htmlFor="jd-portfolio">Upload portfolio (optional)</label>
                      <input id="jd-portfolio" ref={portfolioRef} type="file" accept=".pdf,.doc,.docx" className="contact-modern-input" style={{ paddingTop: 12 }}
                        onChange={(e) => { setPortfolio(e.target.files?.[0] || null); setErrors((x) => ({ ...x, portfolio: '' })); }} />
                      {err('portfolio')}
                    </div>
                  </div>
                  <div className="contact-modern-grid">
                    <div className="contact-modern-field">
                      <label className="contact-modern-label" htmlFor="jd-note">Cover note</label>
                      <textarea id="jd-note" name="coverNote" className="contact-modern-textarea" style={{ height: 110 }} placeholder="Tell us about yourself and why you're interested in this role." value={form.coverNote} onChange={onChange} />
                    </div>
                  </div>
                  <input tabIndex={-1} autoComplete="off" name="website" value={form.website} onChange={onChange} aria-hidden style={{ position: 'absolute', left: '-9999px' }} />
                  {status?.type === 'error' && (
                    <div className="apply-error" role="alert">
                      <XCircle size={22} /> <span>{status.text}</span>
                    </div>
                  )}
                  <div className="jd-actions">
                    <button className="jc-apply" disabled={submitting} aria-busy={submitting} style={{ border: 0, cursor: submitting ? 'wait' : 'pointer' }}>
                      {submitting ? <><span className="btn-spin" aria-hidden="true" /> {progress !== null && progress < 100 ? `Uploading ${progress}%` : 'Submitting…'}</> : 'Submit Application'}
                    </button>
                    <button type="button" className="jd-cancel" onClick={() => navigate('/careers')}>Cancel</button>
                  </div>
                </form>
                )}
              </div>
            </div>
          )}
        </div>
      </section>

    </div>
  );
}
