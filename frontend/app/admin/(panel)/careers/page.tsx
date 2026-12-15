'use client';
import ResourcePage from '@/components/admin/ResourcePage';
import { Status } from '@/components/admin/kit';
import { dt } from '@/lib/api';

export default function Page() {
  return <ResourcePage title="Job openings" sub="Published jobs appear on the Career page through the open API." noun="Job" path="/admin/careers" module="careers" search
    toggleField="status" filterKey="status" filterOptions={[['DRAFT', 'Draft'], ['PUBLISHED', 'Published'], ['CLOSED', 'Closed']]}
    columns={[{ key: 'title', label: 'Title', render: (r) => <span>{r.title}{r.urgent && <span className="ml-2 rounded bg-red-100 px-1.5 py-0.5 text-[10px] font-bold uppercase text-red-700">Urgent</span>}</span> }, { key: 'department', label: 'Department' }, { key: 'location', label: 'Location' }, { key: 'openings', label: 'Openings' }, { key: 'lastDate', label: 'Last date', render: (r) => dt(r.lastDate) }, { key: 'status', label: 'Status', render: (r) => <Status s={r.status} /> }]}
    defaults={{ status: 'DRAFT', jobType: 'Full-time', openings: 1, skills: [], urgent: false }}
    steps={[
      { title: 'Job details', hint: 'What the job is and where.', keys: ['title', 'department', 'location', 'jobType', 'experience', 'salaryRange', 'openings', 'lastDate'] },
      { title: 'Description & skills', hint: 'What the person will do and needs to know.', keys: ['skills', 'description', 'hrEmail'] },
      { title: 'Publish', hint: 'Whether the job is live on the Career page.', keys: ['status', 'urgent', 'seoTitle', 'metaDescription'] },
    ]}
    fields={[
      { key: 'title', label: 'Job title', required: true, placeholder: 'e.g. CNC Machine Operator' }, { key: 'department', label: 'Department', required: true, source: { path: '/admin/departments', label: 'name', manage: '/admin/departments', noun: 'department' }, }, { key: 'location', label: 'Location', required: true, source: { path: '/admin/locations', label: 'name', manage: '/admin/locations', noun: 'location' }, },
      { key: 'jobType', label: 'Job type', required: true, source: { path: '/admin/job-types', label: 'name', manage: '/admin/job-types', noun: 'job type' }, },
      { key: 'experience', label: 'Experience', required: true, placeholder: 'e.g. 2 - 4 years', source: { path: '/admin/experience-levels', label: 'name', manage: '/admin/experience-levels', noun: 'experience level' } },
      { key: 'salaryRange', label: 'Salary range (optional)', placeholder: 'e.g. ₹25,000 - ₹35,000 / month', source: { path: '/admin/salary-ranges', label: 'name', manage: '/admin/salary-ranges', noun: 'salary range' } }, { key: 'openings', label: 'Number of openings', type: 'number', required: true, placeholder: 'e.g. 2' },
      { key: 'lastDate', label: 'Last date to apply', type: 'date' }, { key: 'skills', label: 'Skills required', type: 'tags', full: true, required: true, placeholder: 'e.g. CNC, Blueprint reading, Quality checks' },
      { key: 'description', label: 'Description, responsibilities and qualifications', type: 'richtext', full: true, required: true }, { key: 'hrEmail', label: 'Send applications to (email)', type: 'email', placeholder: 'e.g. hr@yourcompany.com' },
      { key: 'status', label: 'Status', type: 'select', required: true, options: [['DRAFT', 'Draft'], ['PUBLISHED', 'Published'], ['CLOSED', 'Closed']] },
      { key: 'urgent', label: 'Urgent hiring', type: 'toggle', help: 'Adds an Urgent tag on the Career page.' },
      { key: 'seoTitle', label: 'SEO title (optional)', placeholder: 'Title shown on Google' }, { key: 'metaDescription', label: 'Meta description (optional)', placeholder: 'Summary shown on Google' },
    ]} />;
}
