import React from "react";
import { Link } from "react-router-dom";
import Header from "../../Components/Header";
import Footer from "../../Components/Footer";
import MobileActionBar from "../../Components/MobileActionBar";
import PageSeo from "../../Components/PageSeo";
import Breadcrumbs from "../../Components/Breadcrumbs";
import "./InfoPages.css";

/**
 * Terms and Conditions page for Lucky Impex.
 * This page outlines the terms and conditions of using our website and services.
 */
const TERMS_CONFIRMED = false;

const TermsAndConditions = () => {
    return (
        <>
            <PageSeo
                title="Terms and Conditions | Lucky Impex Birgunj"
                description="Read the terms and conditions for using Lucky Impex website and services, including purchases, warranties, and user responsibilities."
                canonicalPath="/terms-and-conditions"
                noIndex={!TERMS_CONFIRMED}
                breadcrumbs={[{ label: "Home", to: "/" }, { label: "Terms and Conditions", to: "/terms-and-conditions" }]}
            />
            <Header />
            <main className="info-page">
                <div className="info-page__inner">
                    <Breadcrumbs items={[{ label: "Home", to: "/" }, { label: "Terms and Conditions" }]} />
                    <h1>Terms and Conditions</h1>
                    <p className="info-page__lead">
                        Welcome to Lucky Impex. By accessing or using our website and services, you agree to be bound by these Terms and Conditions.
                    </p>

                    <div className="info-card">
                        <h2>1. Acceptance of Terms</h2>
                        <p>
                            By browsing, purchasing, or using any services on our website, you acknowledge that you have read, understood, and agree to be bound by these Terms and Conditions. If you do not agree with any part of these terms, please do not use our website.
                        </p>
                    </div>

                    <div className="info-card">
                        <h2>2. Products and Pricing</h2>
                        <ul>
                            <li>All products are subject to availability. We reserve the right to discontinue any product without notice.</li>
                            <li>Prices are displayed in Nepalese Rupees (NPR) and may change without prior notice.</li>
                            <li>We strive to ensure product accuracy but errors may occur. We reserve the right to cancel orders if pricing errors are discovered.</li>
                            <li>Product images are for illustration purposes and may vary slightly from actual products.</li>
                        </ul>
                    </div>

                    <div className="info-card">
                        <h2>3. Orders and Payments</h2>
                        <ul>
                            <li>Order confirmation is sent via email after successful payment.</li>
                            <li>We accept multiple payment methods including eSewa, Khalti, VISA, Mastercard, Fonepay, and Cash on Delivery.</li>
                            <li>Orders are processed during business hours (Sunday to Friday 10:00 AM to 8:00 PM, Saturday 10:00 AM to 3:00 PM).</li>
                            <li>We reserve the right to refuse or cancel any order for any reason, including suspected fraud or stock unavailability.</li>
                        </ul>
                    </div>

                    <div className="info-card">
                        <h2>4. Delivery and Shipping</h2>
                        <ul>
                            <li>Delivery options, charges, and timing depend on the product and your location.</li>
                            <li>We confirm delivery details before order processing.</li>
                            <li>You can collect orders from our showroom on Ghantaghar Link Road, Birgunj.</li>
                            <li>We are not responsible for delays caused by third-party logistics providers.</li>
                        </ul>
                    </div>

                    <div className="info-card">
                        <h2>5. Returns and Refunds</h2>
                        <ul>
                            <li>Please refer to our <Link to="/return-policy">Return Policy</Link> for detailed information.</li>
                            <li>Returns are subject to inspection and approval by our team.</li>
                            <li>Original packaging and bill must be presented for all returns.</li>
                            <li>Refunds are processed using the original payment method when possible.</li>
                        </ul>
                    </div>

                    <div className="info-card">
                        <h2>6. Warranty</h2>
                        <ul>
                            <li>Warranty coverage depends on the brand and model. Please see our <Link to="/warranty-policy">Warranty Policy</Link> for details.</li>
                            <li>Manufacturer warranty terms apply to all products.</li>
                            <li>Keep your bill as proof of purchase for warranty claims.</li>
                        </ul>
                    </div>

                    <div className="info-card">
                        <h2>7. User Accounts</h2>
                        <ul>
                            <li>You are responsible for maintaining the confidentiality of your account credentials.</li>
                            <li>Notify us immediately if you suspect unauthorized access to your account.</li>
                            <li>We reserve the right to suspend or terminate accounts that violate these terms.</li>
                        </ul>
                    </div>

                    <div className="info-card">
                        <h2>8. Intellectual Property</h2>
                        <p>
                            All content on this website, including text, images, logos, and designs, is the property of Lucky Impex or its licensors and is protected by copyright laws. You may not reproduce, distribute, or create derivative works without our written permission.
                        </p>
                    </div>

                    <div className="info-card">
                        <h2>9. Limitation of Liability</h2>
                        <p>
                            Lucky Impex shall not be liable for any indirect, incidental, special, or consequential damages arising from the use of our products or services. Our liability is limited to the purchase price of the product.
                        </p>
                    </div>

                    <div className="info-card">
                        <h2>10. Governing Law</h2>
                        <p>
                            These Terms and Conditions are governed by the laws of Nepal. Any disputes shall be resolved in the courts of Birgunj, Nepal.
                        </p>
                    </div>

                    <div className="info-card">
                        <h2>11. Changes to Terms</h2>
                        <p>
                            We reserve the right to modify these Terms and Conditions at any time. Changes will be posted on this page with an updated revision date. Your continued use of the website after changes constitutes acceptance of the new terms.
                        </p>
                    </div>

                    <p>
                        For questions about these Terms and Conditions, please <Link to="/contact">contact us</Link> at 051-531789 or WhatsApp +977 9802594022.
                    </p>
                </div>
            </main>
            <Footer />
            <MobileActionBar />
        </>
    );
};

export default TermsAndConditions;
