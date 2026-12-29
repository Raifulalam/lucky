import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Flame, PackageCheck } from "lucide-react";
import { useWholesale } from "../../Components/WholesaleContext";
import { getData } from "../../api/api";
import "./CategoryGrid.css";

const CATEGORY_CONFIG = [
    {
        id: "air-conditioners",
        title: "Air Conditioners",
        subtitle: "Split, Inverter & Commercial",
        tag: "1.0 - 2.0 Ton",
        slug: "AirConditioners",
        defaultImage: "https://images.unsplash.com/photo-1621905251189-08b45d6a269e?auto=format&fit=crop&w=600&q=80",
        localFallback: "/icon-ac.png",
        retailCount: "28+ Models",
        wholesaleCount: "Bulk Available",
    },
    {
        id: "refrigerators",
        title: "Refrigerators",
        subtitle: "Single Door, Double Door & Side-by-Side",
        tag: "Frost-Free",
        slug: "Refrigerators",
        defaultImage: "https://images.unsplash.com/photo-1571175443880-49e1d25b2bc5?auto=format&fit=crop&w=600&q=80",
        localFallback: "/icon-refrigerator.png",
        retailCount: "35+ Models",
        wholesaleCount: "Dealer Rates",
    },
    {
        id: "washing-machines",
        title: "Washing Machines",
        subtitle: "Front Load, Top Load & Semi-Automatic",
        tag: "Inverter",
        slug: "WashingMachines",
        defaultImage: "https://images.unsplash.com/photo-1626806787461-102c1bfaaea1?auto=format&fit=crop&w=600&q=80",
        localFallback: "/icon-washing-machine.png",
        retailCount: "22+ Models",
        wholesaleCount: "Pallet Orders",
    },
    {
        id: "smart-led-tvs",
        title: "Smart LED TVs",
        subtitle: "4K UHD, QLED, Google TV & Android",
        tag: "32\" - 85\"",
        slug: "LEDTelevisions",
        defaultImage: "https://images.unsplash.com/photo-1593784991095-a205069470b6?auto=format&fit=crop&w=600&q=80",
        localFallback: "/icon-tv.png",
        retailCount: "40+ Screens",
        wholesaleCount: "Distributor Pricing",
    },
    {
        id: "kitchen-appliances",
        title: "Kitchen Appliances",
        subtitle: "Mixers, Blenders, Microwaves & Induction",
        tag: "Essentials",
        slug: "KitchenAppliances",
        defaultImage: "https://images.unsplash.com/photo-1588854337236-6889d631faa8?auto=format&fit=crop&w=600&q=80",
        localFallback: "/guest4.jpg",
        retailCount: "50+ Items",
        wholesaleCount: "Master Cartons",
    },
    {
        id: "home-appliances",
        title: "Home Appliances",
        subtitle: "Air Coolers, Heaters, Irons & Geysers",
        tag: "Energy Saving",
        slug: "HomeAppliances",
        defaultImage: "https://images.unsplash.com/photo-1584269600464-37b1b58a9fe7?auto=format&fit=crop&w=600&q=80",
        localFallback: "/guest5.jpg",
        retailCount: "45+ Items",
        wholesaleCount: "Commercial Units",
    },
    {
        id: "hot-deals",
        title: "Hot Deals",
        subtitle: "Festive Discounts & Exchange Bonuses",
        tag: "Up to 35% OFF",
        slug: "products",
        isHot: true,
        defaultImage: "https://images.unsplash.com/photo-1607082348824-0a96f2a4b9da?auto=format&fit=crop&w=600&q=80",
        localFallback: "/guest2.jpg",
        retailCount: "Limited Stock",
        wholesaleCount: "Clearance Bundles",
    },
    {
        id: "wholesale-bundles",
        title: "Wholesale Bundles",
        subtitle: "Assorted Retailer Starter Packs",
        tag: "B2B Special",
        slug: "products",
        isWholesaleSpecial: true,
        defaultImage: "https://images.unsplash.com/photo-1553413077-190dd305871c?auto=format&fit=crop&w=600&q=80",
        localFallback: "/guest6.jpg",
        retailCount: "Package Deals",
        wholesaleCount: "Tiered Rates",
    },
];

const CategoryGrid = () => {
    const { isWholesale } = useWholesale();
    const [categories, setCategories] = useState(CATEGORY_CONFIG);

    useEffect(() => {
        const fetchCategoryImages = async () => {
            try {
                const data = await getData('/products/products?page=1&limit=50');
                if (!Array.isArray(data?.products)) {
                    throw new Error("Product response did not contain a products array.");
                }

                const productsByCategory = data.products
                    .filter((product) => product && typeof product === "object")
                    .reduce((acc, product) => {
                        const category = product.category;
                        if (!acc[category]) {
                            acc[category] = [];
                        }
                        acc[category].push(product);
                        return acc;
                    }, {});

                const updatedCategories = CATEGORY_CONFIG.map(cat => {
                    const categoryProducts = productsByCategory[cat.slug];
                    if (categoryProducts && categoryProducts.length > 0) {
                        const firstProduct = categoryProducts[0];
                        const productImage = firstProduct.images?.[0] || firstProduct.image;
                        if (productImage) {
                            return { ...cat, image: productImage };
                        }
                    }
                    return cat;
                });

                setCategories(updatedCategories);
            } catch (err) {
                console.error('Failed to fetch category images:', err);
            }
        };

        fetchCategoryImages();
    }, []);

    return (
        <section className="category-grid-section" aria-label="Product categories">
            <div className="category-grid-inner">
                <div className="category-cards-grid">
                    {categories.map((cat) => (
                        <Link
                            key={cat.id}
                            to={`/products/${cat.slug}`}
                            className={`category-card-item ${cat.isHot ? "card-hot" : ""} ${
                                cat.isWholesaleSpecial ? "card-wholesale-special" : ""
                            }`}
                        >
                            <div className="cat-card-image-wrap">
                                <img
                                    src={cat.image || cat.defaultImage}
                                    alt={cat.title}
                                    loading="lazy"
                                    onError={(e) => {
                                        e.target.onerror = null;
                                        e.target.src = cat.localFallback;
                                    }}
                                    className="cat-card-img"
                                />
                                <span className="cat-tag-pill">
                                    {cat.isHot && <Flame size={12} />}
                                    {cat.isWholesaleSpecial && <PackageCheck size={12} />}
                                    {cat.tag}
                                </span>
                            </div>

                            <div className="cat-card-body">
                                <h3 className="cat-card-title">{cat.title}</h3>
                                <p className="cat-card-sub">{cat.subtitle}</p>
                                <div className="cat-card-footer">
                                    <span className="cat-card-count">
                                        {isWholesale ? cat.wholesaleCount : cat.retailCount}
                                    </span>
                                    <span className="cat-action-arrow">
                                        <ArrowRight size={16} />
                                    </span>
                                </div>
                            </div>
                        </Link>
                    ))}
                </div>
            </div>
        </section>
    );
};

export default CategoryGrid;
