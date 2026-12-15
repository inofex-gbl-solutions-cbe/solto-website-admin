import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, BriefcaseBusiness, GraduationCap, Megaphone, Factory, ShieldCheck, TrendingUp, Users } from 'lucide-react';
import { SITE, pub } from '../../config/site';
import './css/careers.css';

export interface ApiJob {
  id: number;
  title: string;
  department?: string;
  location?: string;
  jobType?: string;
  experience?: string;
  description?: string;
  openings?: number;
  salaryRange?: string;
  skills?: string[];
  lastDate?: string | null;
  urgent?: boolean;
}

const benefits = [
  { icon: Factory, title: 'Modern equipment', text: 'Hands-on work with cold forging, thread rolling and testing machines.' },
  { icon: GraduationCap, title: 'Training & skills', text: 'Learn on the job, with guidance from experienced engineers.' },
  { icon: ShieldCheck, title: 'Safety first', text: 'A safe, quality-focused workplace where every part is checked.' },
  { icon: TrendingUp, title: 'Room to grow', text: 'New roles and responsibilities as the company expands.' },
  { icon: Users, title: 'Team culture', text: 'A supportive, close-knit team that solves problems together.' },
];

export default function Careers() {
  const [jobs, setJobs] = useState<ApiJob[]>([]);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    fetch(pub(`/jobs`))
      .then((r) => (r.ok ? r.json() : []))
      .then((d) => Array.isArray(d) && setJobs(d))
      .catch(() => {})
      .finally(() => setLoaded(true));
  }, []);

  const live = jobs.length > 0;

  return (
    <div className="careers-page">
      <div className="careers-banner">
        <div className="careers-banner-overlay" />
        <div className="careers-banner-text">
          <h1 className="careers-banner-h1">Build Your Career at {SITE.name}</h1>
          <p className="careers-banner-p">Join a team that engineers fasteners the world can rely on</p>
        </div>
      </div>

      <section className="openings-section">
        <div className="container">
          {loaded && !live ? <HiringOnHold /> : (
          <div className="openings-header-container">
            <h1 className="openings-title">
              <span className="green-text">Current</span> <span className="red-text">Openings</span>
            </h1>
            <p className="openings-desc">
              Explore our current opportunities and take the next step in your career.
            </p>
            <div className="openings-divider" />
          </div>
          )}

          {!loaded ? (
            <p style={{ textAlign: 'center', color: '#666' }}>Loading openings…</p>
          ) : !live ? null : (
            <div className="jc-grid">
              {jobs.map((j) => (
                    <div className="jc-card" key={j.id}>
                      {j.urgent && <span className="urgent-ribbon">Urgent hiring</span>}
                      <h3 className="jc-title">{j.title}</h3>
                      <div className="jc-divider" />
                      {j.department && <p className="jc-row"><b>Department:</b> {j.department}</p>}
                      {j.location && <p className="jc-row"><b>Location:</b> {j.location}</p>}
                      {j.experience && <p className="jc-row"><b>Experience:</b> {j.experience}</p>}
                      <div className="jc-foot">
                        <Link className="jc-apply" to={`/careers/${j.id}`}>Apply</Link>
                        {j.openings ? <span className="jc-open">{j.openings} {j.openings === 1 ? 'Opening' : 'Openings'}</span> : null}
                      </div>
                    </div>
                  ))}
            </div>
          )}

          <div className="why-work">
            <p className="why-work-eyebrow">Life at Solto</p>
            <h2 className="openings-title" style={{ textAlign: 'center' }}>
              <span className="green-text">Why</span> <span className="red-text">Work With Us</span>
            </h2>
            <ul className="why-work-grid">
              {benefits.map(({ icon: Icon, title, text }, i) => (
                <li key={title}>
                  <span className="why-work-num">0{i + 1}</span>
                  <span className="why-work-icon"><Icon size={24} strokeWidth={1.8} /></span>
                  <h3>{title}</h3>
                  <p>{text}</p>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>
    </div>
  );
}

/** Shown instead of the job list when there are no open roles: points people to LinkedIn for new ones. */
function HiringOnHold() {
  return (
    <div className="hold">
      <div className="hold-text">
        <h2 className="hold-title">We're not hiring right now.</h2>
        <p className="hold-lead">
          When new roles open at Solto, we'll announce them on LinkedIn first. Follow us to be the first to know.
        </p>
        <div className="hold-actions">
          <a className="hold-btn" href={SITE.social.linkedin} target="_blank" rel="noopener noreferrer">
            <LinkedInMark /> Follow on LinkedIn
          </a>
          <Link className="hold-link" to="/about-bgr">Learn about us <ArrowRight size={18} /></Link>
        </div>
      </div>

      <a className="hold-card" href={SITE.social.linkedin} target="_blank" rel="noopener noreferrer" aria-label={`${SITE.name} on LinkedIn`}>
        <div className="hold-cover">
          <svg className="hold-waves" viewBox="0 0 600 120" preserveAspectRatio="none" aria-hidden="true">
            {Array.from({ length: 14 }, (_, i) => (
              <path key={i} d={`M-20 ${118 - i * 3} C 140 ${40 - i * 4}, 300 ${150 - i * 2}, 620 ${8 + i * 5}`} fill="none"
                stroke={i % 4 === 3 ? '#8d8e88' : '#e04a3c'} strokeOpacity={0.55} strokeWidth="1" />
            ))}
          </svg>
          <span>SolTO – Solution for Technical Operation</span>
          <span className="hold-in"><LinkedInMark /></span>
        </div>
        <div className="hold-logo"><img src={SITE.logo} alt={`${SITE.name} logo`} /></div>
        <div className="hold-body">
          <h3>Solto Innovations and Aviation Private Limited</h3>
          <p className="hold-tag">Step ahead for a Solution</p>
          <p className="hold-sub">Automation Machinery Manufacturing · Coimbatore, Tamil Nadu</p>
          <ul>
            <li><span><BriefcaseBusiness size={19} /></span>New job openings</li>
            <li><span><GraduationCap size={19} /></span>Internship announcements</li>
            <li><span><Megaphone size={19} /></span>Company news</li>
          </ul>
        </div>
      </a>
    </div>
  );
}

function LinkedInMark() {
  return (
    <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">
      <rect width="24" height="24" rx="4" fill="#0A66C2" />
      <path fill="#fff" d="M7.1 9.6h2.6v8.3H7.1zM8.4 5.6a1.5 1.5 0 1 1 0 3 1.5 1.5 0 0 1 0-3zM11.3 9.6h2.5v1.1c.4-.7 1.2-1.3 2.5-1.3 2.6 0 3.1 1.7 3.1 4v4.5h-2.6v-4c0-1 0-2.2-1.4-2.2s-1.6 1.1-1.6 2.1v4.1h-2.5z" />
    </svg>
  );
}
