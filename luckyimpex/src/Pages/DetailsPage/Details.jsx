import React, { useEffect, useMemo } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, BadgePercent, PackageCheck, ShieldCheck, ShoppingCart, Truck } from "lucide-react";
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

// Helper to generate SEO-optimized product title
const generateProductTitle = (product) => {
    if (!product) return "Product Details | Lucky Impex";

    const brand = product.brand || "";
    const capacity = product.capacity || "";
    const category = product.category || "";
    const model = product.model || "";
    const name = product.name || "";

    // Build title parts in priority order
    const parts = [];
    if (brand) parts.push(brand);
    if (capacity) parts.push(capacity);
    if (category) parts.push(category);
    if (model && !name.toLowerCase().includes(model.toLowerCase())) parts.push(model);

    let base = parts.length > 0 ? parts.join(" ") : name;
    const suffix = " Price in Nepal | Lucky Impex";

    // Trim to ~60 characters, keeping brand and model if possible
    const maxLength = 60 - suffix.length;
    if (base.length <= maxLength) {
        return `${base}${suffix}`;
    }

    // If too long, truncate but keep brand and model
    const brandAndModel = [brand, model].filter(Boolean).join(" ");
    if (brandAndModel && brandAndModel.length <= maxLength) {
        return `${brandAndModel}${suffix}`;
    }

    return `${base.slice(0, maxLength - 3)}...${suffix}`;
};

// Helper to generate SEO-optimized product description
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

    // Trim to ~155 characters
    if (description.length > 155) {
        description = description.slice(0, 152) + "...";
    }

    return description;
};

const formatCurrency = (value) => `Rs ${Number(value || 0).toFixed(0)}`;
const getProductImage = (product) => product?.images?.[0] || product?.image || "/lucky-logo.png";

const ProductDetails = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const dispatch = useCartDispatch();
    const { addNotification } = useNotification();
    const goBack = useGoBack();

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

    // Redirect from MongoDB ID to slug if accessed via ID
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

    // Ensure canonical always uses slug, never ID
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
                <button className="details-back-btn" onClick={goBack}>
                    <ArrowLeft size={18} /> Back
                </button>

                <section className="product-details-content">
                    <div className="product-visual-card">
                        <div className="product-image-frame">
                            <img
                                className="details-product-image"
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
                                <span className="details-savings-badge">
                                    Save {formatCurrency(savings.amount)}
                                </span>
                            )}
                        </div>
                        <div className="details-support-strip">
                            <div><Truck size={18} /> Delivery support available</div>
                            <div><ShieldCheck size={18} /> Store-backed product guidance</div>
                            <div><PackageCheck size={18} /> Category-ready buying help</div>
                        </div>
                    </div>

                    <div className="details-product-info-container">
                        <span className="details-kicker">{productData.brand || "Lucky Impex"}</span>
                        <h1>{productData.brand && productData.model ? `${productData.brand} ${productData.model}` : productData.name}</h1>
                        <p className="details-subcopy">
                            {productData.description || "Product information available from Lucky Impex."}
                        </p>

                        <div className="details-price-panel">
                            <div className="details-current-price">{formatCurrency(productData.price)}</div>
                            <div className="details-mrp">MRP {formatCurrency(productData.mrp)}</div>
                            {savings && (
                                <div className="details-discount-note">
                                    <BadgePercent size={16} /> {savings.percent}% off on listed MRP
                                </div>
                            )}
                        </div>

                        <div className="details-status-row">
                            <span className={`stock-pill ${isOutOfStock ? "out" : "in"}`}>
                                {isOutOfStock ? "Out of stock" : `In stock${productData.stock ? ` (${productData.stock})` : ""}`}
                            </span>
                            <span className="category-pill">{productData.category || "General"}</span>
                        </div>

                        <div className="details-spec-grid">
                            <div className="detail-spec-card">
                                <span>Model</span>
                                <strong>{productData.model || "N/A"}</strong>
                            </div>
                            <div className="detail-spec-card">
                                <span>Brand</span>
                                <strong>{productData.brand || "N/A"}</strong>
                            </div>
                            <div className="detail-spec-card">
                                <span>Capacity / Size</span>
                                <strong>{productData.capacity || "N/A"}</strong>
                            </div>
                            <div className="detail-spec-card">
                                <span>Category</span>
                                <strong>{productData.category || "N/A"}</strong>
                            </div>
                        </div>

                        <div className="details-actions">
                            <button className="details-primary-btn" onClick={handleAddToCart} disabled={isOutOfStock}>
                                <ShoppingCart size={18} />
                                {isOutOfStock ? "Unavailable" : "Add to Cart"}
                            </button>
                            <a
                                href={`https://wa.me/9779802594022?text=${encodeURIComponent(
                                    `Namaste Lucky Impex! 🙏 I have an inquiry about ${productData.name} (Brand: ${productData.brand || "Lucky Impex"}, Model: ${productData.model || "N/A"}, Price: ${formatCurrency(productData.price)}). Is this available?`
                                )}`}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="details-whatsapp-btn"
                            >
                                <FaWhatsapp size={19} />
                                Inquire on WhatsApp
                            </a>
                            <button className="details-secondary-btn" onClick={() => navigate("/products")}>
                                Explore More Products
                            </button>
                        </div>

                        <section className="details-description-card">
                            <h2>Product overview</h2>
                            <p>{productData.description || "Detailed description not available."}</p>
                        </section>
                    </div>
                </section>
            </main>

            <Footer />
        </div>
    );
};

export default ProductDetails;
