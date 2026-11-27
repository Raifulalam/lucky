import React from "react";
import { Link } from "react-router-dom";
import Header from "../../Components/Header";
import Footer from "../../Components/Footer";
import MobileActionBar from "../../Components/MobileActionBar";
import PageSeo from "../../Components/PageSeo";
import Breadcrumbs from "../../Components/Breadcrumbs";
import "./InfoPages.css";

/**
 * Cookies Policy page for Lucky Impex.
 * This page explains how cookies are used on the website.
 */
const TERMS_CONFIRMED = false;

const CookiesPolicy = () => {
    return (
        <>
            <PageSeo
                title="Cookies Policy | Lucky Impex Birgunj"
                description="Learn about how Lucky Impex uses cookies and similar technologies on our website to enhance your browsing experience."
                canonicalPath="/cookies-policy"
                noIndex={!TERMS_CONFIRMED}
                breadcrumbs={[{ label: "Home", to: "/" }, { label: "Cookies Policy", to: "/cookies-policy" }]}
            />
            <Header />
            <main className="info-page">
                <div className="info-page__inner">
                    <Breadcrumbs items={[{ label: "Home", to: "/" }, { label: "Cookies Policy" }]} />
                    <h1>Cookies Policy</h1>
                    <p className="info-page__lead">
                        This Cookies Policy explains how Lucky Impex ("we", "our", or "us") uses cookies and similar technologies on our website to enhance your browsing experience.
                    </p>

                    <div className="info-card">
                        <h2>What Are Cookies?</h2>
                        <p>
                            Cookies are small text files that are stored on your device when you visit our website. They help us provide you with a better experience by remembering your preferences and understanding how you use our site.
                        </p>
                    </div>

                    <div className="info-card">
                        <h2>How We Use Cookies</h2>
                        <ul>
                            <li><strong>Essential Cookies:</strong> Required for the website to function properly, including secure checkout and account access.</li>
                            <li><strong>Performance Cookies:</strong> Help us understand how visitors interact with our website by collecting anonymous information.</li>
                            <li><strong>Functionality Cookies:</strong> Remember your preferences (e.g., language, region) to provide enhanced features.</li>
                            <li><strong>Marketing Cookies:</strong> Used to deliver relevant advertisements and track marketing campaign effectiveness.</li>
                        </ul>
                    </div>

                    <div className="info-card">
                        <h2>Third-Party Cookies</h2>
                        <p>
                            We may use third-party services that place cookies on your device, including Google Analytics for website analytics and social media platforms for sharing content. These third parties have their own privacy policies.
                        </p>
                    </div>

                    <div className="info-card">
                        <h2>Managing Cookies</h2>
                        <ul>
                            <li>You can accept or reject cookies through our cookie consent banner when you first visit the site.</li>
                            <li>Most web browsers allow you to control cookies through browser settings.</li>
                            <li>Disabling cookies may affect the functionality of our website and your user experience.</li>
                        </ul>
                    </div>

                    <div className="info-card">
                        <h2>Updates to This Policy</h2>
                        <p>
                            We may update this Cookies Policy from time to time to reflect changes in our practices or for other operational, legal, or regulatory reasons. Please review this page periodically for any changes.
                        </p>
                    </div>

                    <p>
                        If you have questions about our use of cookies, please <Link to="/contact">contact us</Link> at 051-531789 or WhatsApp +977 9802594022.
                    </p>
                </div>
            </main>
            <Footer />
            <MobileActionBar />
        </>
    );
};

export default CookiesPolicy;
