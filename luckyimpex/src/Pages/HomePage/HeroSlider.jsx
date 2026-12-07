import React, { useState, useEffect, useRef } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
    ArrowRight,
    Building2,
    ChevronLeft,
    ChevronRight,
    CreditCard,
    Heart,
    MapPin,
    Play,
    Quote,
    ShieldCheck,
    ShoppingBag,
    Sparkles,
    Star,
    ThumbsUp,
    X,
} from "lucide-react";
import { useWholesale } from "../../Components/WholesaleContext";
import "./HeroSlider.css";

const RETAIL_SLIDES = [
    {
        id: "retail-1",
        kicker: "Authorized Electronics · Birgunj",
        headlineLine1: "Building a",
        headlineLine2: "smarter home",
        subtitle:
            "Shop 100% genuine LG, Samsung, Whirlpool, Haier & CG appliances in Birgunj with 0% down EMI and official warranty.",
        ctaPrimary: { label: "Start shopping", link: "/products" },
        ctaSecondaryLabel: "Showroom tour",
        image: "/guest1.jpg",
        fallbackImage:
            "https://images.unsplash.com/photo-1593784991095-a205069470b6?auto=format&fit=crop&w=1200&q=80",
        promoCard: {
            title: "0% Down EMI",
            meta: "Financing | Birgunj",
            image: "/icon-ac.png",
            fallback: "/lucky-logo.png",
            link: "/emi",
        },
    },
    {
        id: "retail-2",
        kicker: "Summer & Smart Cooling · Nepal",
        headlineLine1: "Cooling made",
        headlineLine2: "effortless",
        subtitle:
            "Inverter ACs, frost-free refrigerators & smart LED TVs with express doorstep delivery and authorized installation.",
        ctaPrimary: { label: "Explore ACs", link: "/products/AirConditioners" },
        ctaSecondaryLabel: "Showroom tour",
        image: "/guest2.jpg",
        fallbackImage:
            "https://images.unsplash.com/photo-1621905251189-08b45d6a269e?auto=format&fit=crop&w=1200&q=80",
        promoCard: {
            title: "Smart Inverter ACs",
            meta: "Appliances | Warranty",
            image: "/icon-refrigerator.png",
            fallback: "/lucky-logo.png",
            link: "/products/AirConditioners",
        },
    },
];

const WHOLESALE_SLIDES = [
    {
        id: "wholesale-1",
        kicker: "Wholesale Distributor · Madhesh Province",
        headlineLine1: "Powering",
        headlineLine2: "retail growth",
        subtitle:
            "Direct container pricing, official VAT invoicing, and priority stock allocation for electronics dealers across Nepal.",
        ctaPrimary: { label: "Get wholesale quote", action: "rfq" },
        ctaSecondaryLabel: "Showroom tour",
        image: "/guest3.jpg",
        fallbackImage:
            "https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?auto=format&fit=crop&w=1200&q=80",
        promoCard: {
            title: "B2B Bulk Rates",
            meta: "Dealers | VAT Billing",
            image: "/icon-tv.png",
            fallback: "/lucky-logo.png",
            link: "/wholesale",
        },
    },
    {
        id: "wholesale-2",
        kicker: "Certified B2B Partner · Birgunj",
        headlineLine1: "Direct brand",
        headlineLine2: "supply chain",
        subtitle:
            "Stock your store with genuine Smart TVs, washing machines, chest freezers & kitchen appliances at tiered volume margins.",
        ctaPrimary: { label: "Request price sheet", action: "rfq" },
        ctaSecondaryLabel: "Showroom tour",
        image: "/guest6.jpg",
        fallbackImage:
            "https://images.unsplash.com/photo-1553413077-190dd305871c?auto=format&fit=crop&w=1200&q=80",
        promoCard: {
            title: "Container Stock",
            meta: "Wholesale | Logistics",
            image: "/icon-freezer.png",
            fallback: "/lucky-logo.png",
            link: "/wholesale",
        },
    },
];

const DEFAULT_TESTIMONIAL = {
    name: "Ramesh Gupta",
    role: "Birgunj Customer",
    quote:
        "Genuine LG & CG appliances at the best price in Birgunj. Their team delivered and installed our inverter AC the very same day!",
};

const COMMUNITY_AVATARS = [
    { initials: "RG", bg: "#FDE68A", color: "#92400E" },
    { initials: "SP", bg: "#BFDBFE", color: "#1E40AF" },
    { initials: "AK", bg: "#FBCFE8", color: "#9D174D" },
    { initials: "MS", bg: "#DDD6FE", color: "#5B21B6" },
    { initials: "NT", bg: "#BBF7D0", color: "#166534" },
];

const HeroSlider = ({ reviews = [] }) => {
    const { isWholesale, toggleMode, openRfqModal } = useWholesale();
    const navigate = useNavigate();

    const slides = isWholesale ? WHOLESALE_SLIDES : RETAIL_SLIDES;
    const [currentIndex, setCurrentIndex] = useState(0);
    const [isHovered, setIsHovered] = useState(false);
    const [tourOpen, setTourOpen] = useState(false);

    const touchStartX = useRef(0);
    const touchEndX = useRef(0);

    useEffect(() => {
        setCurrentIndex(0);
    }, [isWholesale]);

    useEffect(() => {
        if (isHovered || tourOpen) return undefined;
        const interval = setInterval(() => {
            setCurrentIndex((prev) => (prev + 1) % slides.length);
        }, 6500);
        return () => clearInterval(interval);
    }, [slides.length, isHovered, tourOpen]);

    useEffect(() => {
        if (!tourOpen) return undefined;
        const onKey = (e) => {
            if (e.key === "Escape") setTourOpen(false);
        };
        document.addEventListener("keydown", onKey);
        return () => document.removeEventListener("keydown", onKey);
    }, [tourOpen]);

    const handleNext = () => setCurrentIndex((prev) => (prev + 1) % slides.length);
    const handlePrev = () => setCurrentIndex((prev) => (prev - 1 + slides.length) % slides.length);

    const handleTouchStart = (e) => {
        const touch = e.touches?.[0];
        if (touch) touchStartX.current = touch.clientX;
    };
    const handleTouchMove = (e) => {
        const touch = e.touches?.[0];
        if (touch) touchEndX.current = touch.clientX;
    };
    const handleTouchEnd = () => {
        const delta = touchStartX.current - touchEndX.current;
        if (Math.abs(delta) > 50) {
            if (delta > 0) handleNext();
            else handlePrev();
        }
    };

    const handleCtaClick = (cta) => {
        if (cta.action === "rfq") {
            openRfqModal();
        } else if (cta.link) {
            navigate(cta.link);
        }
    };

    const activeSlide = slides[currentIndex];
    const featuredReview = reviews?.find((r) => r?.review || r?.body) || null;
    const testimonial = featuredReview
        ? {
              name: featuredReview.name || DEFAULT_TESTIMONIAL.name,
              role: "Verified Buyer",
              quote: featuredReview.review || featuredReview.body,
          }
        : DEFAULT_TESTIMONIAL;

    return (
        <>
            <section
                className={`hero-showcase ${isWholesale ? "is-wholesale" : "is-retail"}`}
                onMouseEnter={() => setIsHovered(true)}
                onMouseLeave={() => setIsHovered(false)}
                onTouchStart={handleTouchStart}
                onTouchMove={handleTouchMove}
                onTouchEnd={handleTouchEnd}
                aria-label="Featured electronics showcase"
            >
                {/* Soft Pastel Ambient Blobs */}
                <div className="hero-ambient-glow" aria-hidden="true" />

                <div className="hero-split-container">
                    {/* LEFT COLUMN: Editorial Headline, CTAs & Testimonial */}
                    <div className="hero-copy-col" key={`${isWholesale ? "w" : "r"}-${currentIndex}`}>
                        <div className="hero-top-meta">
                            <span className="hero-eyebrow">{activeSlide.kicker}</span>
                            <div className="hero-mode-switch" role="group" aria-label="Shopping mode">
                                <button
                                    type="button"
                                    className={`hero-mode-btn ${!isWholesale ? "is-active" : ""}`}
                                    onClick={() => isWholesale && toggleMode()}
                                >
                                    <ShoppingBag size={12} />
                                    Retail
                                </button>
                                <button
                                    type="button"
                                    className={`hero-mode-btn ${isWholesale ? "is-active" : ""}`}
                                    onClick={() => !isWholesale && toggleMode()}
                                >
                                    <Building2 size={12} />
                                    Wholesale
                                </button>
                            </div>
                        </div>

                        <h1 className="hero-editorial-h1">
                            <span>{activeSlide.headlineLine1}</span>
                            <br />
                            <span className="hero-h1-accent-row">
                                {activeSlide.headlineLine2}
                                <span className="hero-heart-orb" aria-hidden="true">
                                    <Heart size={20} fill="#ffffff" stroke="#ffffff" />
                                </span>
                            </span>
                        </h1>

                        <p className="hero-editorial-sub">{activeSlide.subtitle}</p>

                        <div className="hero-actions-row">
                            <button
                                type="button"
                                className="hero-cta-pill"
                                onClick={() => handleCtaClick(activeSlide.ctaPrimary)}
                            >
                                <span>{activeSlide.ctaPrimary.label}</span>
                                <span className="hero-cta-arrow">
                                    <ArrowRight size={15} />
                                </span>
                            </button>

                            <button
                                type="button"
                                className="hero-play-trigger"
                                onClick={() => setTourOpen(true)}
                            >
                                <span className="hero-play-circle">
                                    <Play size={14} fill="#0f172a" stroke="#0f172a" />
                                </span>
                                <span>{activeSlide.ctaSecondaryLabel}</span>
                            </button>
                        </div>

                        {/* Bottom-Left Customer Quote Snippet (matching screenshot) */}
                        <div className="hero-testimonial-block">
                            <div className="hero-testimonial-person">
                                <div className="hero-testimonial-avatar-wrap">
                                    <img
                                        src="/default-avatar.png"
                                        alt={testimonial.name}
                                        onError={(e) => {
                                            e.currentTarget.style.display = "none";
                                        }}
                                    />
                                    <span className="hero-avatar-fallback" aria-hidden="true">
                                        {testimonial.name.slice(0, 1)}
                                    </span>
                                    <span className="hero-avatar-sun" aria-hidden="true">
                                        <Sparkles size={11} />
                                    </span>
                                </div>
                                <div>
                                    <strong>{testimonial.name}</strong>
                                    <span>{testimonial.role}</span>
                                </div>
                            </div>

                            <div className="hero-testimonial-quote">
                                <Quote size={16} className="hero-quote-mark" aria-hidden="true" />
                                <p>{testimonial.quote}</p>
                                <Link to="/reviews" className="hero-reviews-link">
                                    Read verified reviews →
                                </Link>
                            </div>
                        </div>
                    </div>

                    {/* RIGHT COLUMN: Vibrant Geometric Circles + Showcase + Floating Cards */}
                    <div className="hero-visual-col">
                        <div className="hero-collage-stage">
                            {/* Geometric Pastel & Vibrant Circles */}
                            <div className="hero-circle hero-circle--orange" aria-hidden="true" />
                            <div className="hero-circle hero-circle--cyan" aria-hidden="true" />
                            <div className="hero-circle hero-circle--pink" aria-hidden="true" />
                            <div className="hero-dot-matrix" aria-hidden="true" />

                            {/* Subtle Floating Sparkle Pill */}
                            <div className="hero-float-sparkle" aria-hidden="true">
                                <ShieldCheck size={14} />
                                <span>Genuine Warranty</span>
                            </div>

                            {/* Main Showcase Image */}
                            <div className="hero-image-frame">
                                <img
                                    src={activeSlide.image}
                                    alt={`${activeSlide.headlineLine1} ${activeSlide.headlineLine2}`}
                                    width="640"
                                    height="680"
                                    fetchpriority="high"
                                    loading="eager"
                                    onError={(e) => {
                                        e.currentTarget.onerror = null;
                                        e.currentTarget.src = activeSlide.fallbackImage;
                                    }}
                                />

                                {/* Slide Controls inside visual corner */}
                                <div className="hero-slide-controls">
                                    <button
                                        type="button"
                                        className="hero-mini-nav"
                                        onClick={handlePrev}
                                        aria-label="Previous showcase"
                                    >
                                        <ChevronLeft size={16} />
                                    </button>
                                    <div className="hero-mini-dots">
                                        {slides.map((_, idx) => (
                                            <button
                                                key={idx}
                                                type="button"
                                                className={`hero-mini-dot ${idx === currentIndex ? "is-active" : ""}`}
                                                onClick={() => setCurrentIndex(idx)}
                                                aria-label={`Show slide ${idx + 1}`}
                                            />
                                        ))}
                                    </div>
                                    <button
                                        type="button"
                                        className="hero-mini-nav"
                                        onClick={handleNext}
                                        aria-label="Next showcase"
                                    >
                                        <ChevronRight size={16} />
                                    </button>
                                </div>
                            </div>

                            {/* Blue Thumbs-Up Badge (Bottom-Left of visual) */}
                            <div className="hero-thumbs-badge" aria-hidden="true">
                                <ThumbsUp size={18} fill="#ffffff" stroke="#ffffff" />
                            </div>

                            {/* Floating White Promo Card (Bottom-Right, matching screenshot) */}
                            <Link to={activeSlide.promoCard.link} className="hero-floating-card">
                                <div className="hero-floating-card-img">
                                    <img
                                        src={activeSlide.promoCard.image}
                                        alt={activeSlide.promoCard.title}
                                        onError={(e) => {
                                            e.currentTarget.onerror = null;
                                            e.currentTarget.src = activeSlide.promoCard.fallback;
                                        }}
                                    />
                                </div>
                                <div className="hero-floating-card-body">
                                    <strong>{activeSlide.promoCard.title}</strong>
                                    <span>{activeSlide.promoCard.meta}</span>
                                </div>
                                <span className="hero-floating-heart" aria-hidden="true">
                                    <Heart size={12} fill="#ef4444" stroke="#ef4444" />
                                </span>
                            </Link>

                            {/* Bottom Community Avatar Strip */}
                            <div className="hero-community-strip">
                                <div className="hero-avatar-stack">
                                    {COMMUNITY_AVATARS.map((av) => (
                                        <span
                                            key={av.initials}
                                            className="hero-stack-dot"
                                            style={{ backgroundColor: av.bg, color: av.color }}
                                        >
                                            {av.initials}
                                        </span>
                                    ))}
                                </div>
                                <div className="hero-community-meta">
                                    <div className="hero-stars">
                                        {[...Array(5)].map((_, i) => (
                                            <Star key={i} size={11} fill="#F59E0B" stroke="#F59E0B" />
                                        ))}
                                    </div>
                                    <span>15,000+ Happy Homes</span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* Showroom Tour Lightweight Modal */}
            {tourOpen && (
                <div className="hero-tour-backdrop" role="dialog" aria-modal="true" aria-label="Lucky Impex Showroom Tour">
                    <div className="hero-tour-modal">
                        <div className="hero-tour-header">
                            <div>
                                <span className="hero-tour-badge">Birgunj Flagship Showroom</span>
                                <h2>Experience Lucky Impex In Person</h2>
                            </div>
                            <button
                                type="button"
                                className="hero-tour-close"
                                onClick={() => setTourOpen(false)}
                                aria-label="Close showroom tour"
                            >
                                <X size={20} />
                            </button>
                        </div>

                        <div className="hero-tour-gallery">
                            <img src="/guest1.jpg" alt="Lucky Impex Showroom Display" />
                            <img src="/guest2.jpg" alt="Air Conditioners and Cooling Range" />
                            <img src="/guest3.jpg" alt="Washing Machines and Refrigerators" />
                        </div>

                        <div className="hero-tour-details">
                            <p>
                                <MapPin size={16} />{" "}
                                <strong>Ghantaghar Link Road, Birgunj</strong> · Open Sun–Fri 10:00 AM – 8:00 PM (Sat till 3:00 PM)
                            </p>
                            <div className="hero-tour-actions">
                                <Link to="/store" className="hero-tour-btn primary" onClick={() => setTourOpen(false)}>
                                    Visit Showroom Page
                                </Link>
                                <Link to="/emi" className="hero-tour-btn secondary" onClick={() => setTourOpen(false)}>
                                    <CreditCard size={16} /> Check 0% Down EMI
                                </Link>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </>
    );
};

export default HeroSlider;
