import React, { useEffect, useState } from "react";
import Header from "../../Components/Header";
import Footer from "../../Components/Footer";
import PageSeo from "../../Components/PageSeo";
import MobileActionBar from "../../Components/MobileActionBar";
import { WholesaleProvider } from "../../Components/WholesaleContext";
import { SITE_CONFIG } from "../../seo/siteConfig";
import { buildAggregateRatingSchema } from "../../seo/schemas";
import { BASE_URL } from "../../api/api";

import CategoryGrid from "./CategoryGrid";
import ProductListingSection from "./ProductListingSection";
import BrandsCarousel from "./BrandsCarousel";
import TrustBadgesStrip from "./TrustBadgesStrip";

import "./Home.css";

const HomeContent = () => {
    const [reviews, setReviews] = useState([]);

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

    const aggregateRatingSchema = reviews.length > 0 ? buildAggregateRatingSchema(reviews) : null;

    return (
        <div className="home-page">
            <PageSeo
                title="Lucky Impex | Authorized Dealer Birgunj | LG, Samsung, Whirlpool, Haier, CG, Bajaj, Yasuda"
                description="Shop 100% genuine electronics & home appliances at Lucky Impex, Birgunj. Authorized dealer for LG, Samsung, Whirlpool, Haier, CG, Bajaj, Yasuda in Parsa & Madhesh Province."
                canonicalPath="/"
                localBusiness
                faq={SITE_CONFIG.faqs}
                schemas={aggregateRatingSchema ? [aggregateRatingSchema] : []}
            />

            <Header />

            <main className="home-main">
                {/* Hero Section */}
                <section className="home-hero-section">
                    <div className="hero-content">
                        <h1 className="hero-title">Quality Electronics for Your Home</h1>
                        <p className="hero-subtitle">Authorized dealer for LG, Samsung, Whirlpool, Haier, CG, Bajaj, Yasuda & more in Birgunj, Nepal</p>
                        <a href="/products" className="hero-cta">Shop Now</a>
                    </div>
                </section>

                {/* Trust Badges */}
                <div className="trust-badges-wrapper">
                    <div className="trust-badges-inner">
                        <TrustBadgesStrip />
                    </div>
                </div>

                {/* Categories */}
                <section className="home-categories-shell">
                    <div className="home-categories-inner">
                        <div className="categories-header">
                            <h2>Shop by Category</h2>
                            <p>Find the perfect appliance for your home</p>
                        </div>
                        <CategoryGrid />
                    </div>
                </section>

                {/* Products */}
                <section className="home-products-shell">
                    <div className="home-products-inner">
                        <div className="products-header">
                            <h2>Featured Products</h2>
                            <p>Latest arrivals and best sellers</p>
                        </div>
                        <ProductListingSection />
                    </div>
                </section>

                {/* Brands */}
                <section className="home-brands-shell">
                    <div className="home-brands-inner">
                        <div className="brands-header">
                            <h3>Our Brand Partners</h3>
                        </div>
                        <BrandsCarousel />
                    </div>
                </section>

                {/* Contact */}
                <section className="home-contact-shell">
                    <div className="home-contact-inner">
                        <div className="contact-header">
                            <h2>Visit Our Showroom</h2>
                            <p>Experience products in person at our Birgunj store</p>
                        </div>
                        <div className="contact-info-grid">
                            <div className="contact-info-card">
                                <div className="contact-icon">📍</div>
                                <h3>Address</h3>
                                <p>{SITE_CONFIG.address.streetAddress}</p>
                                <p>{SITE_CONFIG.address.addressLocality}, {SITE_CONFIG.address.addressRegion}</p>
                            </div>
                            <div className="contact-info-card">
                                <div className="contact-icon">📞</div>
                                <h3>Phone</h3>
                                <p>{SITE_CONFIG.phone}</p>
                                <p>WhatsApp: {SITE_CONFIG.whatsappDisplay}</p>
                            </div>
                            <div className="contact-info-card">
                                <div className="contact-icon">🕐</div>
                                <h3>Store Hours</h3>
                                <p>Sun-Fri: 10:00 AM - 8:00 PM</p>
                                <p>Saturday: 10:00 AM - 3:00 PM</p>
                            </div>
                            <div className="contact-info-card">
                                <div className="contact-icon">✉️</div>
                                <h3>Email</h3>
                                <p>{SITE_CONFIG.supportEmail}</p>
                            </div>
                        </div>
                    </div>
                </section>
            </main>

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
