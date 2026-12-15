import { SITE } from '../../config/site';
import { PageHero, Wrap } from '../../components/corp/ui';

type Doc = { title: string; intro: string; sections: [string, string][] };

const contactLine = () => `For any question about this page, contact ${SITE.legalName}${SITE.email ? ` at ${SITE.email}` : ' through the Contact page'}.`;

const PRIVACY: () => Doc = () => ({
  title: 'Privacy policy',
  intro: `${SITE.legalName} ("we") respects your privacy. This policy explains what we collect through this website and how we use it.`,
  sections: [
    ['Information we collect', 'When you send an enquiry or apply for a job, we collect the details you enter: name, email, phone number, company, message, and for job applications your resume, experience and salary details. We also collect basic, anonymous usage data needed to run the website.'],
    ['How we use it', 'Enquiry details are used to respond to you and to prepare proposals. Job applications are used only for recruitment. We do not sell or rent your personal information.'],
    ['Storage and security', 'Information is stored on secured servers with restricted access. Resumes are kept in private storage that is not publicly accessible, and are retained only as long as needed for recruitment.'],
    ['Sharing', 'We share information only with service providers who help us operate the website and our business (for example hosting and email), under confidentiality, or when required by law.'],
    ['Your choices', 'You may ask us to access, correct or delete the personal information you have given us.'],
    ['Contact', contactLine()],
  ],
});

const TERMS: () => Doc = () => ({
  title: 'Terms & conditions',
  intro: `These terms apply to your use of this website, operated by ${SITE.legalName}.`,
  sections: [
    ['Use of the website', 'The content on this website is provided for general information about our company, capabilities, products and services. It does not form an offer or a contract.'],
    ['Quotations and orders', 'Any supply of products or services is governed by a written quotation, purchase order or agreement between you and us, including any applicable confidentiality, export-control and quality requirements.'],
    ['Intellectual property', 'Text, images, logos and other material on this website belong to us or our licensors and may not be copied or used without written permission.'],
    ['Confidential information', 'Please do not send classified or export-controlled information through the website forms. Contact us first and we will agree a secure channel.'],
    ['Limitation of liability', 'We take care to keep the website accurate, but we do not guarantee that it is complete, current or free of errors, and we are not liable for loss arising from its use.'],
    ['Governing law', 'These terms are governed by the laws of India, and the courts of Coimbatore, Tamil Nadu have jurisdiction.'],
    ['Contact', contactLine()],
  ],
});

function Legal({ doc }: { doc: Doc }) {
  return (
    <>
      <PageHero eyebrow="Legal" title={doc.title} crumbs={[[doc.title]]} />
      <section className="py-20">
        <Wrap>
          <div className="mx-auto max-w-3xl">
            <p className="text-[17px] leading-relaxed text-steel">{doc.intro}</p>
            {doc.sections.map(([h, t], i) => (
              <div key={h} className="mt-10 border-t border-hair pt-8"><h2 className="text-[20px] font-semibold">{i + 1}. {h}</h2><p className="mt-3 leading-relaxed text-steel">{t}</p></div>
            ))}
          </div>
        </Wrap>
      </section>
    </>
  );
}
export const PrivacyPolicy = () => <Legal doc={PRIVACY()} />;
export const TermsConditions = () => <Legal doc={TERMS()} />;
