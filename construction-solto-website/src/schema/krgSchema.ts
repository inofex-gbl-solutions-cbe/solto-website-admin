import { SITE } from '../config/site';

export const localBusinessSchema = {
    "@context": "https://schema.org",
    "@type": "LocalBusiness",
    "name": SITE.name,
    "image": `${SITE.url}${SITE.logo}`,
    "url": SITE.url,
    "telephone": SITE.phone,
    "email": SITE.email,
    "address": {
        "@type": "PostalAddress",
        "streetAddress": SITE.address,
        "addressCountry": "IN"
    }
};

export const organizationSchema = {
    "@context": "https://schema.org",
    "@type": "Organization",
    "name": SITE.name,
    "url": SITE.url,
    "logo": `${SITE.url}${SITE.logo}`,
    "description": "Engineering company manufacturing bolts, nuts, washers, screws, studs and anchors.",
    "contactPoint": {
        "@type": "ContactPoint",
        "telephone": SITE.phone,
        "contactType": "sales",
        "availableLanguage": ["English", "Tamil", "Hindi"]
    },
    "sameAs": Object.values(SITE.social)
};

export const articleSchema = {
    "@context": "https://schema.org",
    "@type": "Article",
    "mainEntityOfPage": { "@type": "WebPage", "@id": SITE.url },
    "headline": "Solto Innovations and Aviation: Precision Fastener Manufacturing",
    "description": "How Solto Innovations and Aviation manufactures high-tensile bolts, nuts, washers and anchors with in-house forging, heat treatment and testing.",
    "image": `${SITE.url}${SITE.logo}`,
    "author": { "@type": "Organization", "name": SITE.name, "url": SITE.url },
    "publisher": { "@type": "Organization", "name": SITE.name, "logo": { "@type": "ImageObject", "url": `${SITE.url}${SITE.logo}` } }
};
