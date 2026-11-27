import React from "react";
import { Link } from "react-router-dom";
import Header from "../../Components/Header";
import Footer from "../../Components/Footer";
import MobileActionBar from "../../Components/MobileActionBar";
import PageSeo from "../../Components/PageSeo";
import Breadcrumbs from "../../Components/Breadcrumbs";
import "./InfoPages.css";

/**
 * Legal Policy page for Lucky Impex.
 * This page provides an overview of all legal policies and notices.
 */
const TERMS_CONFIRMED = false;

const LegalPolicy = () => {
    return (
        <>
            <PageSeo
                title="Legal Policy | Lucky Impex Birgunj"
                description="Access all legal policies, notices, and compliance information for Lucky Impex, including privacy, terms, and regulatory compliance."
                canonicalPath="/legal-policy"
                noIndex={!TERMS_CONFIRMED}
                breadcrumbs={[{ label: "Home", to: "/" }, { label: "Legal Policy", to: "/legal-policy" }]}
            />
            <Header />
            <main className="info-page">
                <div className="info-page__inner">
                    <Breadcrumbs items={[{ label: "Home", to: "/" }, { label: "Legal Policy" }]} />
                    <h1>Legal Policy</h1>
                    <p className="info-page__lead">
                        This page provides an overview of all legal policies, notices, and compliance information related to Lucky Impex and our website operations.
                    </p>

                    <div className="info-card">
                        <h2>Our Legal Policies</h2>
                        <p>
                            Lucky Impex is committed to operating transparently and in compliance with applicable laws and regulations. Below you will find links to our key legal documents:
                        </p>
                        <ul>
                            <li><Link to="/terms-and-conditions">Terms and Conditions</Link> - Terms governing the use of our website and services</li>
                            <li><Link to="/cookies-policy">Cookies Policy</Link> - Information about our use of cookies and tracking technologies</li>
                            <li><Link to="/delivery-policy">Delivery Policy</Link> - Information about delivery and shipping procedures</li>
                            <li><Link to="/return-policy">Return Policy</Link> - Policy for product returns and exchanges</li>
                            <li><Link to="/warranty-policy">Warranty Policy</Link> - Warranty information for our products</li>
                        </ul>
                    </div>

                    <div className="info-card">
                        <h2>Business Registration</h2>
                        <ul>
                            <li><strong>Business Name:</strong> Lucky Impex</li>
                            <li><strong>Location:</strong> Ghantaghar Link Road, Birgunj, Parsa, Nepal</li>
                            <li><strong>Business Type:</strong> Authorized Electronics Dealer & Wholesaler</li>
                            <li><strong>Operation Hours:</strong> Sunday to Friday 10:00 AM to 8:00 PM, Saturday 10:00 AM to 3:00 PM</li>
                        </ul>
                    </div>

                    <div className="info-card">
                        <h2>Product Compliance</h2>
                        <ul>
                            <li>All products sold are genuine and sourced from authorized distributors.</li>
                            <li>We are an authorized dealer for major brands including LG, Samsung, Whirlpool, Haier, CG, and others.</li>
                            <li>Products comply with Nepal's import and customs regulations.</li>
                            <li>Manufacturer warranties are honored as per brand-specific terms.</li>
                        </ul>
                    </div>

                    <div className="info-card">
                        <h2>Data Protection and Privacy</h2>
                        <ul>
                            <li>We collect and process personal data in accordance with applicable data protection laws.</li>
                            <li>Customer information is used solely for order processing, delivery, and customer service.</li>
                            <li>We do not sell or share your personal data with third parties for marketing purposes without your consent.</li>
                            <li>We implement reasonable security measures to protect your data.</li>
                        </ul>
                    </div>

                    <div className="info-card">
                        <h2>Consumer Rights</h2>
                        <ul>
                            <li>Customers have the right to receive accurate product information before purchase.</li>
                            <li>All products are covered by applicable consumer protection laws in Nepal.</li>
                            <li>We provide clear information about pricing, delivery, and warranty terms.</li>
                            <li>Customers can contact us for any complaints or disputes regarding products or services.</li>
                        </ul>
                    </div>

                    <div className="info-card">
                        <h2>Payment and Financial Compliance</h2>
                        <ul>
                            <li>We accept payments through authorized digital wallets (eSewa, Khalti) and payment gateways.</li>
                            <li>All transactions are processed securely through PCI-compliant payment processors.</li>
                            <li>Cash on Delivery is available as per Nepal's payment regulations.</li>
                            <li>Tax invoices are provided for all purchases as required by law.</li>
                        </ul>
                    </div>

                    <div className="info-card">
                        <h2>Dispute Resolution</h2>
                        <p>
                            In the event of any dispute, we encourage customers to first contact our customer service team at 051-531789 or WhatsApp +977 9802594022. Most issues can be resolved through direct communication. If disputes cannot be resolved amicably, they will be handled according to Nepal's consumer protection laws and regulations.
                        </p>
                    </div>

                    <div className="info-card">
                        <h2>Updates to Legal Policies</h2>
                        <p>
                            We may update our legal policies from time to time to reflect changes in our operations, applicable laws, or regulatory requirements. Significant changes will be notified on our website. Your continued use of our services after changes constitutes acceptance of the updated policies.
                        </p>
                    </div>

                    <p>
                        For specific legal inquiries or to request additional information, please <Link to="/contact">contact us</Link> at 051-531789 or WhatsApp +977 9802594022, or email us at luckyimpex4u@gmail.com.
                    </p>
                </div>
            </main>
            <Footer />
            <MobileActionBar />
        </>
    );
};

export default LegalPolicy;
