import { useState, useEffect, useCallback } from 'react';
import './FixedCenterSlider.css';

const images = [
    "/bgr/photos/bolts-8.jpg",
    "/bgr/photos/nuts-3.jpg",
    "/bgr/photos/screws-13.jpg",
    "/bgr/photos/anchors-9.jpg",
    "/bgr/photos/pins-3.jpg",
    "/bgr/photos/bolts-6.jpg",
];

const FixedCenterSlider = () => {
    const [currentIndex, setCurrentIndex] = useState(0);
    const [isAnimating, setIsAnimating] = useState(false);

    const getIndices = () => {
        const total = images.length;
        const left = (currentIndex - 1 + total) % total;
        const center = currentIndex;
        const right = (currentIndex + 1) % total;
        return { left, center, right };
    };

    const { left, center, right } = getIndices();

    const handleNext = useCallback(() => {
        if (isAnimating) return;
        setIsAnimating(true);
        setCurrentIndex((prev) => (prev + 1) % images.length);
        setTimeout(() => setIsAnimating(false), 500);
    }, [isAnimating]);

    const handlePrev = useCallback(() => {
        if (isAnimating) return;
        setIsAnimating(true);
        setCurrentIndex((prev) => (prev - 1 + images.length) % images.length);
        setTimeout(() => setIsAnimating(false), 500);
    }, [isAnimating]);

    // Auto-play
    useEffect(() => {
        const timer = setInterval(() => {
            handleNext();
        }, 3000);
        return () => clearInterval(timer);
    }, [handleNext]);

    return (
        <section className="fixed-center-slider">
            <div className="container">
                <div className="slider-wrapper">

                {/* LEFT Card - Tilted, with Prev Arrow */}
                <div className="slide-card slide-left" onClick={handlePrev}>
                    <div className="card-bg">
                        <img
                            src={images[left]}
                            alt="Previous"
                            className={`card-image ${isAnimating ? 'img-enter-left' : ''}`}
                        />
                    </div>
                    <button className="nav-arrow" onClick={handlePrev} aria-label="Previous">
                        <svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                            <path d="M15 18l-6-6 6-6" strokeLinecap="round" strokeLinejoin="round" />
                        </svg>
                    </button>
                </div>

                {/* CENTER Card - Large & flat */}
                <div className="slide-card slide-center">
                    <div className="card-bg">
                        <img
                            src={images[center]}
                            alt="Current"
                            className={`card-image ${isAnimating ? 'img-scale-center' : ''}`}
                        />
                    </div>
                </div>

                {/* RIGHT Card - Tilted, with Next Arrow */}
                <div className="slide-card slide-right" onClick={handleNext}>
                    <div className="card-bg">
                        <img
                            src={images[right]}
                            alt="Next"
                            className={`card-image ${isAnimating ? 'img-exit-right' : ''}`}
                        />
                    </div>
                    <button className="nav-arrow" onClick={handleNext} aria-label="Next">
                        <svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                            <path d="M9 18l6-6-6-6" strokeLinecap="round" strokeLinejoin="round" />
                        </svg>
                    </button>
                </div>

                </div>
            </div>
        </section>
    );
};

export default FixedCenterSlider;