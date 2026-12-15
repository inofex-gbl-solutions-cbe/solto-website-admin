import { useEffect } from "react";
import { Helmet } from "react-helmet-async";
import { useLocation } from "react-router-dom";
import useSeo from "./useSeo";
import { SITE } from "../../config/site";

export default function Seo() {
    const location = useLocation();

    const slug =
        location.pathname
            .replace(/^\/|\/$/g, "")
            .toLowerCase() || "home";

    const seo = useSeo(slug);

    useEffect(() => {
        if (seo) {
            document.dispatchEvent(new Event("render-event"));
        }
    }, [seo]);

    const defaultSeo = {
        title: `${SITE.name} | ${SITE.tagline}`,
        description: "Precision bolts, nuts, washers and fasteners manufactured in India.",
        keywords: "fasteners, bolts, nuts, washers",
    };

    const canonicalUrl = `${SITE.url}${location.pathname}`;

    return (
        <Helmet prioritizeSeoTags>
            <title>{seo?.title || defaultSeo.title}</title>

            <meta
                name="description"
                content={seo?.description || defaultSeo.description}
            />

            <meta
                name="keywords"
                content={seo?.keywords || defaultSeo.keywords}
            />

            <link rel="canonical" href={canonicalUrl} />

            <meta
                property="og:title"
                content={seo?.title || defaultSeo.title}
            />

            <meta
                property="og:description"
                content={seo?.description || defaultSeo.description}
            />

            <meta property="og:url" content={canonicalUrl} />

            <meta property="og:type" content="website" />
        </Helmet>
    );
}