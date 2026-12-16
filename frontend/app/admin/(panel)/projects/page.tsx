'use client';
import ResourcePage from '@/components/admin/ResourcePage';
import { SITE_URL } from '@/lib/contentIcons';
export default function Page() {
  return <ResourcePage title="Projects & case studies" sub="Project portfolio. Only entries switched to Published appear on the website, so keep confidential work as drafts." noun="Project" path="/admin/projects" module="content" search sortable toggleField="published"
    where={{ page: 'Projects', section: 'Projects page (About menu, once one is published) and case study pages', url: `${SITE_URL}/projects` }}
    columns={[{ key: 'title', label: 'Project', render: (r) => <span><b>{r.title}</b>{r.caseStudy && <span className="ml-2 pill bg-slate-100 text-slate-600">Case study</span>}</span> }, { key: 'client', label: 'Client' }, { key: 'industry', label: 'Industry' }, { key: 'year', label: 'Year' }]}
    defaults={{ published: false, caseStudy: true, featured: false, tags: [], gallery: [], sortOrder: 1 }}
    steps={[{ title: 'Project', hint: 'Who, what and when.', keys: ['title', 'client', 'industry', 'year', 'tags', 'summary', 'image'] }, { title: 'Case study', hint: 'The challenge, what Solto did and the result.', keys: ['caseStudy', 'challenge', 'solution', 'outcome', 'gallery'] }, { title: 'Publish', hint: 'Only publish work the client has approved for publication.', keys: ['published', 'featured', 'sortOrder'] }]}
    fields={[
      { key: 'title', label: 'Project title', required: true },
      { key: 'client', label: 'Client (or "Confidential")' },
      { key: 'industry', label: 'Industry', source: { path: '/admin/industries', label: 'name', manage: '/admin/industries', noun: 'industry' } },
      { key: 'year', label: 'Year', placeholder: 'e.g. 2025' },
      { key: 'tags', label: 'Tags', type: 'tags', full: true, placeholder: 'e.g. SPM, Automation' },
      { key: 'summary', label: 'Summary', type: 'textarea', required: true, full: true },
      { key: 'image', label: 'Cover image', type: 'image' },
      { key: 'caseStudy', label: 'Show as a case study', type: 'toggle', help: 'Adds the challenge / solution / outcome story.' },
      { key: 'challenge', label: 'Challenge', type: 'textarea', full: true, hideWhen: (f) => !f.caseStudy },
      { key: 'solution', label: 'Solution', type: 'textarea', full: true, hideWhen: (f) => !f.caseStudy },
      { key: 'outcome', label: 'Outcome', type: 'textarea', full: true, hideWhen: (f) => !f.caseStudy },
      { key: 'gallery', label: 'Gallery images', type: 'images' },
      { key: 'published', label: 'Published (approved for publication)', type: 'toggle' },
      { key: 'featured', label: 'Feature on the home page', type: 'toggle' },
      { key: 'sortOrder', label: 'Display order', type: 'number' },
    ]} />;
}
