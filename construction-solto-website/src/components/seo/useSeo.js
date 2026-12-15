import { useEffect, useState } from "react";
import seoData from "./seo.json";

export default function useSeo(slug) {
    const [seo, setSeo] = useState(null);

    useEffect(() => {
        const cleanSlug = slug.replace(/^\/|\/$/g, "").toLowerCase() || "home";
        const pageSeo = seoData[cleanSlug];

        if (pageSeo) {
            setSeo(pageSeo);
        } else {
            console.warn("SEO: No matching slug found:", cleanSlug);
            setSeo(null);
        }
    }, [slug]);

    return seo;
}