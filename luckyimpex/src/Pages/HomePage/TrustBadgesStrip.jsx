import React from "react";
import { Award, ShieldCheck, Store, CreditCard, Truck } from "lucide-react";
import "./TrustBadgesStrip.css";

const TRUST_ITEMS = [
    {
        icon: <Award size={24} />,
        title: "Authorized Dealer",
        description: "LG, Samsung, Whirlpool, Haier, CG, Bajaj, Yasuda",
    },
    {
        icon: <ShieldCheck size={24} />,
        title: "100% Genuine",
        description: "Official manufacturer warranty",
    },
    {
        icon: <Store size={24} />,
        title: "Showroom Pickup",
        description: "Test before purchase in Birgunj",
    },
    {
        icon: <CreditCard size={24} />,
        title: "Easy EMI",
        description: "Flexible financing options",
    },
    {
        icon: <Truck size={24} />,
        title: "Fast Delivery",
        description: "Across Birgunj & Nepal",
    },
];

const TrustBadgesStrip = () => {
    return (
        <div className="trust-badges-track">
            {TRUST_ITEMS.map((item, index) => (
                <div key={index} className="trust-badge-item">
                    <div className="trust-badge-icon">{item.icon}</div>
                    <div className="trust-badge-content">
                        <h4>{item.title}</h4>
                        <p>{item.description}</p>
                    </div>
                </div>
            ))}
        </div>
    );
};

export default TrustBadgesStrip;
