import React from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Percent, Zap, Truck } from "lucide-react";
import "./PromotionalBanner.css";

const PromotionalBanner = ({ banner }) => {
    return (
        <article className="promo-banner-card">
            <div className="promo-banner-inner">
                {/* Banner Image Side */}
                <div className="promo-image-side">
                    <img
                        src={banner.image}
                        alt={banner.title}
                        className="promo-banner-img"
                        onError={(e) => {
                            e.target.onerror = null;
                            e.target.src = "/lucky-logo.png";
                        }}
                    />
                    {banner.badge && (
                        <span className="promo-badge">{banner.badge}</span>
                    )}
                </div>

            </div>
        </article>
    );
};

export default PromotionalBanner;
