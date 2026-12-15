export interface SeoData {
    title: string;
    description: string;
    keywords: string;
}

export default function useSeo(slug: string): SeoData | null;