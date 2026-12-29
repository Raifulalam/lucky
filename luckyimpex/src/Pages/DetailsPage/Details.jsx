import React, { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Star, Heart, ChevronRight, Package, Truck, Shield, RotateCcw } from "lucide-react";
import { FaWhatsapp } from "react-icons/fa";
import Header from "../../Components/Header";
import Footer from "../../Components/Footer";
import { useCartDispatch } from "../../Components/CreateReducer";
import { useNotification } from "../../Components/NotificationContext";
import useGoBack from "../../hooks/useGoback";
import { getData } from "../../api/api";
import { useQuery } from "@tanstack/react-query";
import PageSeo from "../../Components/PageSeo";
import Breadcrumbs from "../../Components/Breadcrumbs";
import { buildCatalogCacheKey, readCatalogCache, writeCatalogCache } from "../../utils/catalogCache";
import { trackAddToCart, trackViewItem } from "../../Components/GoogleAnalytics";
import { toTitleCase } from "../../seo/siteConfig";
import "./Details.css";

const generateProductTitle = (product) => {
    if (!product) return "Product Details | Lucky Impex";

    const brand = product.brand || "";
    const capacity = product.capacity || "";
    const category = product.category || "";
    const model = product.model || "";
    const name = product.name || "";

    const parts = [];
    if (brand) parts.push(brand);
    if (capacity) parts.push(capacity);
    if (category) parts.push(category);
    if (model && !name.toLowerCase().includes(model.toLowerCase())) parts.push(model);

    let base = parts.length > 0 ? parts.join(" ") : name;
    const suffix = " Price in Nepal | Lucky Impex";

    const maxLength = 60 - suffix.length;
    if (base.length <= maxLength) {
        return `${base}${suffix}`;
    }

    const brandAndModel = [brand, model].filter(Boolean).join(" ");
    if (brandAndModel && brandAndModel.length <= maxLength) {
        return `${brandAndModel}${suffix}`;
    }

    return `${base.slice(0, maxLength - 3)}...${suffix}`;
};

const generateProductDescription = (product) => {
    if (!product) return "Buy from Lucky Impex, Birgunj.";

    const brand = product.brand || "";
    const model = product.model || "";
    const category = product.category || "";
    const price = product.price ? `Rs ${Number(product.price).toLocaleString()}` : "";
    const inStock = Number(product.stock || 0) > 0;

    let desc = [];
    if (brand) desc.push(brand);
    if (model) desc.push(model);
    if (category) desc.push(category);

    const opening = desc.length > 0 ? desc.join(" ") : product.name;
    let description = `${opening}.`;

    if (price) description += ` Price: ${price}.`;
    if (inStock) description += " Available in Birgunj.";

    description += " EMI/0% down payment available.";

    if (description.length > 155) {
        description = description.slice(0, 152) + "...";
    }

    return description;
};

const formatCurrency = (value) => `Rs ${Number(value || 0).toLocaleString()}`;
const getProductImage = (product) => product?.images?.[0] || product?.image || "/lucky-logo.png";

const ProductDetails = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const dispatch = useCartDispatch();
    const { addNotification } = useNotification();
    const goBack = useGoBack();
    const [activeTab, setActiveTab] = useState("detail");
    const [selectedSize, setSelectedSize] = useState("");

    const queryKey = ["product-details", id];

    const { data: productData, isLoading, error } = useQuery({
        queryKey,
        queryFn: async ({ signal }) => {
            const cacheKey = buildCatalogCacheKey("product-details", id);
            const cached = await readCatalogCache(cacheKey);

            try {
                const data = await getData(`/products/products/${id}`, { signal });
                if (!data) {
                    throw new Error("Product not found");
                }
                await writeCatalogCache(cacheKey, data);
                return data;
            } catch (err) {
                if (cached) return cached;
                throw err;
            }
        },
        staleTime: 5 * 60 * 1000,
    });

    useEffect(() => {
        if (productData?.slug && /^[0-9a-fA-F]{24}$/.test(id)) {
            navigate(`/product/${productData.slug}`, { replace: true });
        }
    }, [productData, id, navigate]);

    const savings = useMemo(() => {
        if (!productData?.mrp || !productData?.price) return null;
        const amount = Number(productData.mrp) - Number(productData.price);
        if (amount <= 0) return null;
        const percent = Math.round((amount / Number(productData.mrp)) * 100);
        return { amount, percent };
    }, [productData]);

    useEffect(() => {
        if (productData) {
            trackViewItem(productData);
        }
    }, [productData]);

    const handleAddToCart = () => {
        if (!productData) return;

        dispatch({
            type: "ADD_ITEM",
            id: productData._id,
            image: getProductImage(productData),
            name: productData.name,
            mrp: productData.mrp,
            price: productData.price,
        });

        trackAddToCart(productData);

        addNotification({
            title: "Success",
            message: "Item added to cart.",
            type: "success",
            container: "top-right",
            dismiss: { duration: 5000 },
        });
    };

    if (isLoading) {
        return (
            <div className="details-page">
                <Header />
                <div className="details-loading" aria-busy="true" aria-live="polite">
                    Loading product details...
                </div>
                <Footer />
            </div>
        );
    }

    if (error) {
        return (
            <div className="details-page">
                <Header />
                <div className="details-error">
                    <p>{error.message}</p>
                    <button onClick={() => navigate("/products")}>Back to products</button>
                </div>
                <Footer />
            </div>
        );
    }

    const imageUrl = getProductImage(productData);
    const isOutOfStock = Number(productData?.stock) <= 0;
    const breadcrumbs = [
        { label: "Home", to: "/" },
        { label: "Products", to: "/products" },
        ...(productData?.category ? [{ label: toTitleCase(productData.category), to: `/products/${productData.category}` }] : []),
        { label: productData?.name || "Product" },
    ];

    const canonicalSlug = productData?.slug || id;

    return (
        <div className="details-page">
            <PageSeo
                title={generateProductTitle(productData)}
                description={generateProductDescription(productData)}
                canonicalPath={`/product/${canonicalSlug}`}
                image={imageUrl}
                product={productData}
                breadcrumbs={breadcrumbs}
                ogType="product"
            />

            <Header />
            <Breadcrumbs items={breadcrumbs} />

            <main className="product-detail-container">
                <div className="product-detail-wrapper">
                    {/* Left Side - Product Images */}
                    <div className="product-visual-section">
                        <div className="main-image-container">
                            <img
                                className="main-product-image"
                                src={imageUrl}
                                alt={productData?.name || "Product image"}
                                loading="eager"
                                decoding="async"
                                fetchPriority="high"
                                onError={(e) => {
                                    e.currentTarget.onerror = null;
                                    e.currentTarget.src = "/lucky-logo.png";
                                }}
                            />
                            {savings && (
                                <div className="discount-badge">
                                    {savings.percent}% OFF
                                </div>
                            )}
                        </div>
                        <div className="product-variations">
                            <span className="variations-label">OTHER VARIATIONS</span>
                            <div className="variation-thumbnails">
                                <div className="variation-thumb active">
                                    <img src={imageUrl} alt="Variation 1" />
                                </div>
                                <div className="variation-thumb">
                                    <img src={imageUrl} alt="Variation 2" />
                                </div>
                                <div className="variation-thumb">
                                    <img src={imageUrl} alt="Variation 3" />
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Right Side - Product Info */}
                    <div className="product-info-section">
                        {/* Breadcrumbs */}
                        <div className="product-breadcrumbs">
                            <span>{productData?.brand?.toUpperCase() || "BRAND"}</span>
                            <ChevronRight size={14} />
                            <span>{productData?.category?.toUpperCase() || "CATEGORY"}</span>
                            <ChevronRight size={14} />
                            <span>{productData?.model?.toUpperCase() || "MODEL"}</span>
                        </div>

                        {/* Product Code */}
                        <div className="product-code">
                            CODE: {productData?._id?.slice(-8).toUpperCase() || "N/A"}
                        </div>

                        {/* Product Name */}
                        <h1 className="product-title">
                            {productData?.name || "Product Name"}
                        </h1>

                        {/* Price */}
                        <div className="price-section">
                            <span className="current-price">{formatCurrency(productData.price)}</span>
                            {productData.mrp && (
                                <span className="original-price">{formatCurrency(productData.mrp)}</span>
                            )}
                        </div>

                        {/* Rating */}
                        <div className="rating-section">
                            <div className="stars">
                                {[1, 2, 3, 4, 5].map((star) => (
                                    <Star
                                        key={star}
                                        size={18}
                                        className="star filled"
                                        fill="currentColor"
                                    />
                                ))}
                            </div>
                            <span className="review-count">17 reviews</span>
                        </div>

                        {/* Description */}
                        <p className="product-description">
                            {productData.description || "Product description not available."}
                        </p>

                        {/* Size Selection */}
                        <div className="size-selection">
                            <div className="size-row">
                                <label>UK</label>
                                <select className="size-select">
                                    <option>Select</option>
                                    <option>6</option>
                                    <option>7</option>
                                    <option>8</option>
                                    <option>9</option>
                                    <option>10</option>
                                </select>
                            </div>
                            <div className="size-row">
                                <label>SIZE</label>
                                <select 
                                    className="size-select"
                                    value={selectedSize}
                                    onChange={(e) => setSelectedSize(e.target.value)}
                                >
                                    <option value="">Select Size</option>
                                    <option value="S">S</option>
                                    <option value="M">M</option>
                                    <option value="L">L</option>
                                    <option value="XL">XL</option>
                                </select>
                            </div>
                            <a href="#" className="size-guide-link">SIZE GUIDE</a>
                        </div>

                        {/* Actions */}
                        <div className="product-actions">
                            <button 
                                className="add-to-cart-btn" 
                                onClick={handleAddToCart}
                                disabled={isOutOfStock}
                            >
                                ADD TO CART
                            </button>
                            <button className="wishlist-btn">
                                <Heart size={20} />
                            </button>
                        </div>

                        {/* Delivery Estimate */}
                        <div className="delivery-estimate">
                            <Package size={18} />
                            <span>Delivery within 3-5 business days</span>
                            <a href="#" className="terms-link">Read Terms and Conditions</a>
                        </div>

                        {/* Features */}
                        <div className="product-features">
                            <div className="feature-item">
                                <Truck size={20} />
                                <span>Free Delivery in Birgunj</span>
                            </div>
                            <div className="feature-item">
                                <Shield size={20} />
                                <span>1 Year Warranty</span>
                            </div>
                            <div className="feature-item">
                                <RotateCcw size={20} />
                                <span>7 Days Return Policy</span>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Tabs Section */}
                <div className="product-tabs-section">
                    <div className="tabs-header">
                        <button 
                            className={`tab-btn ${activeTab === "detail" ? "active" : ""}`}
                            onClick={() => setActiveTab("detail")}
                        >
                            DETAIL
                        </button>
                        <button 
                            className={`tab-btn ${activeTab === "size" ? "active" : ""}`}
                            onClick={() => setActiveTab("size")}
                        >
                            SIZE DETAIL
                        </button>
                        <button 
                            className={`tab-btn ${activeTab === "return" ? "active" : ""}`}
                            onClick={() => setActiveTab("return")}
                        >
                            RETURN POLICY
                        </button>
                        <button 
                            className={`tab-btn ${activeTab === "delivery" ? "active" : ""}`}
                            onClick={() => setActiveTab("delivery")}
                        >
                            DELIVERY INFO
                        </button>
                    </div>

                    <div className="tab-content">
                        {activeTab === "detail" && (
                            <div className="spec-table">
                                <div className="spec-row">
                                    <span className="spec-label">SKU</span>
                                    <span className="spec-value">{productData?._id?.slice(-8).toUpperCase() || "N/A"}</span>
                                </div>
                                <div className="spec-row">
                                    <span className="spec-label">Brand</span>
                                    <span className="spec-value">{productData?.brand || "N/A"}</span>
                                </div>
                                <div className="spec-row">
                                    <span className="spec-label">Model</span>
                                    <span className="spec-value">{productData?.model || "N/A"}</span>
                                </div>
                                <div className="spec-row">
                                    <span className="spec-label">Category</span>
                                    <span className="spec-value">{productData?.category || "N/A"}</span>
                                </div>
                                <div className="spec-row">
                                    <span className="spec-label">Capacity</span>
                                    <span className="spec-value">{productData?.capacity || "N/A"}</span>
                                </div>
                                <div className="spec-row">
                                    <span className="spec-label">Stock</span>
                                    <span className="spec-value">{productData?.stock || "0"}</span>
                                </div>
                            </div>
                        )}

                        {activeTab === "size" && (
                            <div className="tab-text">
                                <p>Size guide information will be displayed here.</p>
                            </div>
                        )}

                        {activeTab === "return" && (
                            <div className="tab-text">
                                <p>Return policy information will be displayed here.</p>
                            </div>
                        )}

                        {activeTab === "delivery" && (
                            <div className="tab-text">
                                <p>Delivery information will be displayed here.</p>
                            </div>
                        )}
                    </div>
                </div>

                {/* WhatsApp Inquiry */}
                <div className="whatsapp-section">
                    <a
                        href={`https://wa.me/9779802594022?text=${encodeURIComponent(
                            `Namaste Lucky Impex! 🙏 I have an inquiry about ${productData.name} (Brand: ${productData.brand || "Lucky Impex"}, Model: ${productData.model || "N/A"}, Price: ${formatCurrency(productData.price)}). Is this available?`
                        )}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="whatsapp-btn"
                    >
                        <FaWhatsapp size={24} />
                        <span>Inquire on WhatsApp</span>
                    </a>
                </div>
            </main>

            <Footer />
        </div>
    );
};

export default ProductDetails;
