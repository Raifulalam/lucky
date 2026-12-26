// import React, { useEffect, useState } from "react";
import Header from "../../Components/Header";
import Footer from "../../Components/Footer";
import PageSeo from "../../Components/PageSeo";
import MobileActionBar from "../../Components/MobileActionBar";
import { WholesaleProvider } from "../../Components/WholesaleContext";
import { SITE_CONFIG } from "../../seo/siteConfig";
import { buildAggregateRatingSchema } from "../../seo/schemas";
import { BASE_URL } from "../../api/api";
import { useEffect, useState } from "react";

import HeroSlider from "./HeroSlider";
import ProductListingSection from "./ProductListingSection";
import BrandsCarousel from "./BrandsCarousel";

// import PromoModal from "./PromoModal";

import "./Home.css";

const HomeContent = () => {
    const [reviews, setReviews] = useState([]);

    // Fetch reviews for aggregate rating schema
    useEffect(() => {
        const fetchReviews = async () => {
            try {
                const response = await fetch(`${BASE_URL}/review`);
                const data = await response.json();
                if (response.ok && data.success) {
                    setReviews(Array.isArray(data.reviews) ? data.reviews.filter(Boolean) : []);
                }
            } catch (error) {
                console.error("Failed to fetch reviews for homepage:", error);
            }
        };
        fetchReviews();
    }, []);

    // Generate aggregate rating schema
    const aggregateRatingSchema = reviews.length > 0 ? buildAggregateRatingSchema(reviews) : null;

    return (
        <div className="home-page">
            {/* SEO Metadata */}
            <PageSeo
                title="Lucky Impex | Authorized Dealer Birgunj | LG, Samsung, Whirlpool, Haier, CG, Bajaj, Yasuda"
                description="Shop 100% genuine electronics & home appliances at Lucky Impex, Birgunj. Authorized dealer for LG, Samsung, Whirlpool, Haier, CG, Bajaj, Yasuda in Parsa & Madhesh Province. AC, fridge, washing machine, microwave, chimney, air fryer, purifier, mixer, vacuum, deep freezer, showcase & more. Official warranty, EMI & store pickup."
                canonicalPath="/"
                localBusiness
                faq={SITE_CONFIG.faqs}
                schemas={aggregateRatingSchema ? [aggregateRatingSchema] : []}
            />

            {/* Promotional Ad Modal */}
            {/* <PromoModal
                open={showPromo}
                onClose={() => setShowPromo(false)}
            /> */}

            {/* 1. TOP UTILITY & MAIN STICKY NAVIGATION */}
            <Header />

            <main className="home-main">
                {/* 2. DYNAMIC DUAL-TRACK HERO SECTION */}
                <HeroSlider reviews={reviews} />

                {/* 3. HYBRID PRODUCT LISTING CARDS (Dynamic Retail / Wholesale Pricing) */}
                <ProductListingSection />

                {/* 4. PARTNER BRANDS CAROUSEL */}
                <section className="home-brands-shell">
                    <div className="home-brands-inner">
                        <div className="brands-title-row">
                            <span className="section-pill">Authorized Brand Partners</span>
                            <h3>Official Brand Dealerships & Certified Distribution</h3>
                        </div>
                        <BrandsCarousel />
                    </div>
                </section>
            </main>

            {/* 5. FOOTER & FIXED MOBILE ACTION BAR */}
            <Footer />
            <MobileActionBar />
        </div>
    );
};

const Home = () => {
    return (
        <WholesaleProvider>
            <HomeContent />
        </WholesaleProvider>
    );
};

export default Home;
