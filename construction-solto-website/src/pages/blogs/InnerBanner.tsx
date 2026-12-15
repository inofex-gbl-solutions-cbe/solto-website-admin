interface InnerBannerProps {
    image: string;
    title: string;
}

export default function InnerBanner({
    image,
    title,
}: InnerBannerProps) {
    return (
        <div
            className="inner-banner"
            style={{
                backgroundImage: `linear-gradient(rgb(0 0 0 / 48%), rgb(0 0 0 / 8%)), url("${image}")`,
            }}
        >
            <div className="inner-banner-text">
                <h1 className="inner-banner-h1">{title}</h1>
            </div>
        </div>
    );
}