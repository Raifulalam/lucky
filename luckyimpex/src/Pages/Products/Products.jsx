import socket from "../../socket"
import React, { useState, useEffect, useContext, useCallback, useRef, useMemo } from "react";
import "./products.css";
import Header from "../../Components/Header";
import Footer from "../../Components/Footer";
import MobileActionBar from "../../Components/MobileActionBar";
import { useCartDispatch } from "../../Components/CreateReducer";
import { useNavigate, useParams, useSearchParams } from "react-router-dom";
import luckyImage from "../../Images/lucky.png";
import backimg from "../../Images/backimg.jpg";
import back01 from "../../Images/back01.png";
import back02 from "../../Images/back04.jpg";
import back03 from "../../Images/back03.jpg";
import { UserContext } from "../../Components/UserContext";
import EditProductModal from "./EditProductModal";
import Modal from "../../Components/Modal";
import { useNotification } from "../../Components/NotificationContext";
import PageSeo from "../../Components/PageSeo";
import Breadcrumbs from "../../Components/Breadcrumbs";
import { categories as categoryCatalog, brands as brandCatalog } from "../HomePage/Constants";
import { authRequest, getData } from "../../api/api";
import { useInfiniteQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { buildCatalogCacheKey, clearCatalogCache, readCatalogCache, writeCatalogCache } from "../../utils/catalogCache";
import ProductQuickViewModal from "./ProductQuickViewModal";
import { Eye, Search, X, SlidersHorizontal, Check, ShoppingCart, ChevronLeft, ChevronRight } from "lucide-react";
import { Link } from "react-router-dom";
import { trackAddToCart, trackSearch } from "../../Components/GoogleAnalytics";


const HERO_IMAGES = [backimg, back01, back02, back03, luckyImage];

const PRODUCT_HERO_SLIDES = [
    {
        eyebrow: "Finest Range of",
        accentTitle: "Home Appliances",
        subline: "Only for You",
        image: "https://images.unsplash.com/photo-1556911220-bff31c812dba?auto=format&fit=crop&w=1400&q=80",
        fallback: "/guest1.jpg",
    },
    {
        eyebrow: "Finest Range of",
        accentTitle: "Kitchen Appliances",
        subline: "Only for You",
        image: "https://images.unsplash.com/photo-1588854337236-6889d631faa8?auto=format&fit=crop&w=1400&q=80",
        fallback: "/guest2.jpg",
    },
    {
        eyebrow: "Finest Range of",
        accentTitle: "Smart Cooling ACs",
        subline: "Only for You",
        image: "https://images.unsplash.com/photo-1621905251189-08b45d6a269e?auto=format&fit=crop&w=1400&q=80",
        fallback: "/guest3.jpg",
    },
];

const SHOWCASE_TRIO_CATEGORIES = [
    {
        slug: "KitchenAppliances",
        title: "Kitchen Appliances",
        subtitle: "Mixers, Microwaves & Induction",
        image: "https://images.unsplash.com/photo-1588854337236-6889d631faa8?auto=format&fit=crop&w=800&q=80",
        fallback: "/guest1.jpg",
    },
    {
        slug: "AirConditioners",
        title: "Air Conditioners",
        subtitle: "Inverter & Split Cooling",
        image: "https://images.unsplash.com/photo-1621905251189-08b45d6a269e?auto=format&fit=crop&w=800&q=80",
        fallback: "/guest2.jpg",
    },
    {
        slug: "Refrigerators",
        title: "Refrigerators",
        subtitle: "Single & Double Door Frost-Free",
        image: "https://images.unsplash.com/photo-1571175443880-49e1d25b2bc5?auto=format&fit=crop&w=800&q=80",
        fallback: "/guest3.jpg",
    },
];

const PRODUCT_PAGE_BANNERS = [
    {
        id: "products-promo-1",
        title: "Special Offer - 25% OFF on Air Conditioners",
        description: "Beat the heat with our special AC offers. Professional installation included!",
        badge: "LIMITED TIME",
        category: "Seasonal Sale",
        image: "/guest2.jpg",
        ctaText: "Shop ACs",
        ctaLink: "/products/AirConditioners",
        theme: "theme-red",
        offers: [
            { icon: "percent", text: "25% OFF on Select Models" },
            { icon: "truck", text: "Free Installation" },
            { icon: "zap", text: "0% EMI Available" },
        ],
    },
    {
        id: "products-promo-2",
        title: "Refrigerator Festival",
        description: "Upgrade your kitchen with the latest refrigerators. Best prices guaranteed!",
        badge: "FESTIVAL",
        category: "Home Appliances",
        image: "/guest1.jpg",
        ctaText: "Shop Fridges",
        ctaLink: "/products/Refrigerators",
        theme: "theme-green",
        offers: [
            { icon: "percent", text: "Up to 30% OFF" },
            { icon: "truck", text: "Free Delivery" },
            { icon: "zap", text: "Exchange Old Fridge" },
        ],
    },
    {
        id: "products-promo-3",
        title: "Washing Machine Special",
        description: "Fully automatic washing machines at unbeatable prices. Front load & top load available.",
        badge: "SPECIAL",
        category: "Laundry Appliances",
        image: "/guest3.jpg",
        ctaText: "Shop Washing Machines",
        ctaLink: "/products/WashingMachines",
        theme: "theme-orange",
        offers: [
            { icon: "percent", text: "Starting from ₨ 20,000" },
            { icon: "truck", text: "Free Installation" },
            { icon: "zap", text: "Easy EMI Options" },
        ],
    },
];

const getImageSrc = (src, fallbackSrc) => {
    return src ? `${src}` : fallbackSrc;
};

const getProductImage = (product) => product?.images?.[0] || product?.image || "";

const formatCurrency = (value) => {
    const amount = Number(value);
    if (Number.isNaN(amount)) return "N/A";
    return `Rs ${amount.toFixed(0)}`;
};

const getSavings = (mrp, price) => {
    const original = Number(mrp);
    const finalPrice = Number(price);

    if (Number.isNaN(original) || Number.isNaN(finalPrice) || original <= finalPrice) {
        return null;
    }

    const amount = original - finalPrice;
    const percentage = Math.round((amount / original) * 100);
    return { amount, percentage };
};

const formatCategoryLabel = (value = "") => value.replace(/([A-Z])/g, " $1").trim();

const Products = () => {
    const { category } = useParams();
    const [searchParams] = useSearchParams();
    const queryClient = useQueryClient();
    const { addNotification } = useNotification();
    const navigate = useNavigate();
    const { user } = useContext(UserContext);
    const userRole = user?.role || "user";
    const dispatch = useCartDispatch();

    const searchQueryFromUrl = searchParams.get('search') || '';
    const [searchTerm, setSearchTerm] = useState(searchQueryFromUrl);
    const [debouncedSearch, setDebouncedSearch] = useState(searchQueryFromUrl);
    const [selectedCategory, setSelectedCategory] = useState(category || "");
    const [selectedBrand, setSelectedBrand] = useState("");
    const [sortBy, setSortBy] = useState("featured");

    // Price range & stock filters
    const [minPrice, setMinPrice] = useState("");
    const [maxPrice, setMaxPrice] = useState("");
    const [showInStockOnly, setShowInStockOnly] = useState(false);
    const [showFiltersPanel, setShowFiltersPanel] = useState(false);

    // Quick view states
    const [quickViewProduct, setQuickViewProduct] = useState(null);
    const [isQuickViewOpen, setIsQuickViewOpen] = useState(false);

    // Add loading indicator per product
    const [addingItems, setAddingItems] = useState({});

    const [isModalOpen, setIsModalOpen] = useState(false);
    const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
    const [isAddModalOpen, setIsAddModalOpen] = useState(false);
    const [selectedProduct, setSelectedProduct] = useState(null);

    const [newProduct, setNewProduct] = useState({
        name: "",
        mrp: "",
        bestBuyPrice: "",
        category: "",
        model: "",
        description: "",
        image: "",
        keywords: "",
        brand: "",
        capacity: "",
        stock: "",
    });
    const [newProductImage, setNewProductImage] = useState(null);
    const [newProductPreview, setNewProductPreview] = useState("");

    const autoLoadObserverRef = useRef(null);
    const placeholderImage = "/lucky-logo.png";
    const supportsAutoLoad = typeof window !== "undefined" && "IntersectionObserver" in window;

    // Debounce search term to prevent flooding queries
    useEffect(() => {
        const handler = setTimeout(() => {
            setDebouncedSearch(searchTerm);
        }, 400);
        return () => clearTimeout(handler);
    }, [searchTerm]);

    useEffect(() => {
        if (!debouncedSearch.trim()) return;

        trackSearch(debouncedSearch.trim(), {
            item_list_name: selectedCategory || "all-products",
        });
    }, [debouncedSearch, selectedCategory]);

    // Update state category when URL parameter changes
    useEffect(() => {
        setSelectedCategory(category || "");
    }, [category]);

    // Update search term when URL search parameter changes
    useEffect(() => {
        const searchFromUrl = searchParams.get('search') || '';
        if (searchFromUrl !== searchTerm) {
            setSearchTerm(searchFromUrl);
            setDebouncedSearch(searchFromUrl);
        }
    }, [searchParams,searchTerm]);

    // TanStack Query: Infinite products fetcher
  const {
    data,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    isLoading,
    isFetching,
    isError,
    error,
    refetch,
} = useInfiniteQuery({
    queryKey: [
    "products",
    debouncedSearch,
    selectedCategory,
    selectedBrand,
    minPrice,
    maxPrice,
    showInStockOnly,
    sortBy,
],

   queryFn: async ({ pageParam = 1, signal }) => {
    const cacheKey = buildCatalogCacheKey(
        "products",
        selectedCategory,
        debouncedSearch,
        pageParam
    );

    // Read cache only as a fallback
    const cached = await readCatalogCache(cacheKey);

    try {
        let url;

        // 🔎 SEARCH — searches ALL products in MongoDB
        if (debouncedSearch.trim()) {
            url = `/products/products/search/${encodeURIComponent(
                debouncedSearch.trim()
            )}?page=${pageParam}&limit=20`;
        }

        // 📦 NORMAL PRODUCT LIST
        else {
            url = `/products/products?page=${pageParam}&limit=20`;
        }

        // Category filter
        if (selectedCategory) {
            url += `&category=${encodeURIComponent(selectedCategory)}`;
        }

     

        const payload = await getData(url, { signal });

        // Update your secondary catalog cache
        await writeCatalogCache(cacheKey, payload);

        return payload;

    } catch (err) {
        // Only use old cache if backend request actually fails
        if (cached) {
            console.warn(
                "Using catalog cache because API failed:",
                err
            );

            return cached;
        }

        throw err;
    }
},
    initialPageParam: 1,

    getNextPageParam: (lastPage, allPages) => {
        const nextPage = allPages.length + 1;

        return nextPage <= lastPage.pages
            ? nextPage
            : undefined;
    },

    staleTime: 60 * 1000,

    refetchOnWindowFocus: false,
});

    // Derive flat array of products from pages
    const products = useMemo(() => {
        if (!Array.isArray(data?.pages)) return [];
        return data.pages
            .flatMap((page) => (Array.isArray(page?.products) ? page.products : []))
            .filter((product) => product && typeof product === "object");
    }, [data]);

    const updateProductInQueries = useCallback(
    (updatedProduct) => {
        queryClient.setQueriesData(
            {
                queryKey: ["products"],
            },
            (oldData) => {
                if (!oldData?.pages) {
                    return oldData;
                }

                return {
                    ...oldData,
                    pages: oldData.pages.map((page) => ({
                        ...page,
                        products: Array.isArray(page.products)
                            ? page.products.map((product) =>
                                product._id === updatedProduct._id
                                    ? { ...product, ...updatedProduct }
                                    : product
                            )
                            : page.products,
                    })),
                };
            }
        );

        // Update product-details cache if it exists
        queryClient.setQueriesData(
            {
                queryKey: ["product-details"],
            },
            (oldData) => {
                if (!oldData) return oldData;

                if (oldData._id === updatedProduct._id) {
                    return {
                        ...oldData,
                        ...updatedProduct,
                    };
                }

                if (oldData.product?._id === updatedProduct._id) {
                    return {
                        ...oldData,
                        product: {
                            ...oldData.product,
                            ...updatedProduct,
                        },
                    };
                }

                return oldData;
            }
        );
    },
    [queryClient]
);


const removeProductFromQueries = useCallback(
    (productId) => {
        queryClient.setQueriesData(
            {
                queryKey: ["products"],
            },
            (oldData) => {
                if (!oldData?.pages) {
                    return oldData;
                }

                return {
                    ...oldData,
                    pages: oldData.pages.map((page) => ({
                        ...page,
                        products: Array.isArray(page.products)
                            ? page.products.filter(
                                (product) => product._id !== productId
                            )
                            : page.products,
                    })),
                };
            }
        );

        queryClient.removeQueries({
            queryKey: ["product-details", productId],
        });
    },
    [queryClient]
);


const addProductToQueries = useCallback(
    (newProduct) => {
        queryClient.setQueriesData(
            {
                queryKey: ["products"],
            },
            (oldData) => {
                if (!oldData?.pages?.length) {
                    return oldData;
                }

                const alreadyExists = oldData.pages.some((page) =>
                    page.products?.some(
                        (product) => product._id === newProduct._id
                    )
                );

                if (alreadyExists) {
                    return oldData;
                }

                return {
                    ...oldData,
                    pages: oldData.pages.map((page, index) => {
                        if (index !== 0) {
                            return page;
                        }

                        return {
                            ...page,
                            products: [
                                newProduct,
                                ...(page.products || []),
                            ],
                        };
                    }),
                };
            }
        );
    },
    [queryClient]
);
    // Mutations for admin actions
  const saveMutation = useMutation({
    mutationFn: async ({ id, payload }) => {
        return authRequest(`/products/products/${id}`, {
            method: "PUT",
            body: payload,
            isFormData: payload instanceof FormData,
        });
    },

    onSuccess: async (data, variables) => {
        console.log("✅ Product updated:", data);

        /*
         * Backend should return the updated product.
         * Adjust this line if your API uses another property.
         */
        const updatedProduct =
            data?.product ||
            data?.data ||
            data;

        if (updatedProduct?._id) {
            updateProductInQueries(updatedProduct);
        }

        await clearCatalogCache();

        setIsModalOpen(false);
        setSelectedProduct(null);

        addNotification({
            title: "Success!",
            message: "Product updated successfully.",
            type: "success",
            container: "top-right",
            dismiss: {
                duration: 3000,
            },
            dedupeKey: updatedProduct?._id ? `productUpdated:${updatedProduct._id}` : undefined,
        });
    },

    onError: (err) => {
        addNotification({
            title: "Failed!",
            message: err.message || "Failed to update product.",
            type: "danger",
            container: "top-right",
            dismiss: {
                duration: 5000,
            },
        });
    },
});

  const deleteMutation = useMutation({
    mutationFn: async (productId) => {
        return authRequest(
            `/products/products/${productId}`,
            {
                method: "DELETE",
            }
        );
    },

    onSuccess: async (data, productId) => {
        console.log("✅ Product deleted:", productId);

        // 1. Remove immediately from React Query
        removeProductFromQueries(productId);

        // 2. Remove old catalog cache
        await clearCatalogCache();

        // 3. Do NOT wait for invalidateQueries
        // The UI has already been updated.

        dispatch({
            type: "DELETE_PRODUCT",
            payload: productId,
        });

        setIsDeleteModalOpen(false);
        setSelectedProduct(null);

        addNotification({
            title: "Deleted!",
            message: "Product has been deleted.",
            type: "success",
            container: "top-right",
            dismiss: {
                duration: 3000,
            },
            dedupeKey: productId ? `productDeleted:${productId}` : undefined,
        });
    },

    onError: (err) => {
        addNotification({
            title: "Failed!",
            message: err.message || "Failed to delete product.",
            type: "danger",
            container: "top-right",
            dismiss: {
                duration: 5000,
            },
        });
    },
});

   const addMutation = useMutation({
    mutationFn: async (productData) => {
        return authRequest("/products/products", {
            method: "POST",
            body: productData,
            isFormData: productData instanceof FormData,
        });
    },

    onSuccess: async (data) => {
        console.log("✅ Product created:", data);

        /*
         * Backend should return:
         * { product: {...} }
         *
         * or directly return the product.
         */
        const newProduct =
            data?.product ||
            data?.data ||
            data;

        if (newProduct?._id) {
            addProductToQueries(newProduct);
        }

        await clearCatalogCache();

        setIsAddModalOpen(false);

        setNewProduct({
            name: "",
            mrp: "",
            bestBuyPrice: "",
            category: "",
            model: "",
            description: "",
            image: "",
            keywords: "",
            brand: "",
            capacity: "",
            stock: "",
        });

        setNewProductImage(null);
        setNewProductPreview("");

        addNotification({
            title: "Created!",
            message: "Product added successfully.",
            type: "success",
            container: "top-right",
            dismiss: {
                duration: 3000,
            },
            dedupeKey: newProduct?._id ? `productCreated:${newProduct._id}` : undefined,
        });
    },

    onError: (err) => {
        addNotification({
            title: "Failed!",
            message: err.message || "Failed to add product.",
            type: "danger",
            container: "top-right",
            dismiss: {
                duration: 5000,
            },
        });
    },
});

    const categoryOptions = useMemo(() => {
        return [...new Set([
            ...categoryCatalog.map((item) => item.name),
            ...products.map((product) => product.category).filter(Boolean),
        ])];
    }, [products]);

    const brandOptions = useMemo(() => {
        return [...new Set([
            ...brandCatalog,
            ...products.map((product) => product.brand).filter(Boolean),
        ])];
    }, [products]);

    const filteredProducts = useMemo(() => {
    return products.filter((product) => {
        const matchesCategory =
            selectedCategory === "" ||
            product.category === selectedCategory;

        const matchesBrand =
            selectedBrand === "" ||
            product.brand === selectedBrand;

        const priceVal = Number(product.price || 0);

        const matchesMinPrice =
            minPrice === "" ||
            priceVal >= Number(minPrice);

        const matchesMaxPrice =
            maxPrice === "" ||
            priceVal <= Number(maxPrice);

        const matchesStock =
            !showInStockOnly ||
            Number(product.stock || 0) > 0;

        return (
            matchesCategory &&
            matchesBrand &&
            matchesMinPrice &&
            matchesMaxPrice &&
            matchesStock
        );
    });
}, [
    products,
    selectedCategory,
    selectedBrand,
    minPrice,
    maxPrice,
    showInStockOnly,
]);

    const sortedProducts = useMemo(() => {
        return [...filteredProducts].sort((a, b) => {
            switch (sortBy) {
                case "priceLowToHigh":
                    return Number(a.price || 0) - Number(b.price || 0);
                case "priceHighToLow":
                    return Number(b.price || 0) - Number(a.price || 0);
                case "discountHighToLow":
                    return (getSavings(b.mrp, b.price)?.amount || 0) - (getSavings(a.mrp, a.price)?.amount || 0);
                case "nameAToZ":
                    return (a.name || "").localeCompare(b.name || "");
                default:
                    return 0;
            }
        });
    }, [filteredProducts, sortBy]);

    const availableCount = useMemo(() => {
        return sortedProducts.filter((product) => Number(product.stock) > 0).length;
    }, [sortedProducts]);

    const activeFilterCount = useMemo(
        () => [
            selectedCategory,
            selectedBrand,
            debouncedSearch,
            minPrice,
            maxPrice,
            showInStockOnly ? "instock" : ""
        ].filter(Boolean).length,
        [selectedCategory, selectedBrand, debouncedSearch, minPrice, maxPrice, showInStockOnly]
    );

    // Function to intersperse banners between products (like Flipkart)
    const getProductsWithBanners = () => {
        const items = [];
        const bannerInterval = 8; // Insert banner after every 8 products
        let bannerIndex = 0;

        sortedProducts.forEach((product, index) => {
            items.push({ type: 'product', data: product });

            // Insert banner after every bannerInterval products
            if ((index + 1) % bannerInterval === 0 && bannerIndex < PRODUCT_PAGE_BANNERS.length) {
                items.push({ type: 'banner', data: PRODUCT_PAGE_BANNERS[bannerIndex] });
                bannerIndex++;
            }
        });

        return items;
    };

    const itemsWithBanners = getProductsWithBanners();

    const pageTitle = selectedCategory
        ? `${formatCategoryLabel(selectedCategory)} Price in Nepal | Lucky Impex Birgunj`
        : "Electronics & Appliances | Lucky Impex Birgunj";
    
    const pageDescription = selectedCategory
        ? `Shop ${formatCategoryLabel(selectedCategory).toLowerCase()} in Birgunj, Nepal at Lucky Impex. Best prices with official warranty, EMI, and 0% down payment options. Authorized dealer for top brands.`
        : "Shop genuine electronics & home appliances at Lucky Impex Birgunj, Nepal. AC, fridge, washing machine, TV & more with official warranty, EMI, and 0% down payment.";
    const canonicalPath = selectedCategory ? `/products/${selectedCategory}` : "/products";
    const breadcrumbs = useMemo(() => {
        const items = [
            { label: "Home", to: "/" },
            { label: "Products", to: "/products" },
        ];

        if (selectedCategory) {
            items.push({ label: formatCategoryLabel(selectedCategory) });
        }

        return items;
    }, [selectedCategory]);

    // Hero Slider logic
    const [currentSlide, setCurrentSlide] = useState(0);
    useEffect(() => {
        const intervalId = setInterval(
            () => setCurrentSlide((prev) => (prev + 1) % PRODUCT_HERO_SLIDES.length),
            5000
        );
        return () => clearInterval(intervalId);
    }, []);

    const activeHeroSlide = PRODUCT_HERO_SLIDES[currentSlide % PRODUCT_HERO_SLIDES.length];
    const showcaseProducts = sortedProducts.slice(0, 3);

    // IntersectionObserver scroll setup
    const autoLoadTriggerRef = useCallback(
        (node) => {
            if (!supportsAutoLoad) return;

            if (autoLoadObserverRef.current) {
                autoLoadObserverRef.current.disconnect();
            }

            if (isLoading || isFetchingNextPage || !node) return;

            autoLoadObserverRef.current = new IntersectionObserver(
                (entries) => {
                    if (
                        entries[0]?.isIntersecting &&
                        hasNextPage &&
                        !isFetchingNextPage
                    ) {
                        fetchNextPage();
                    }
                },
                {
                    rootMargin: "0px 0px 520px 0px",
                    threshold: 0,
                }
            );

            autoLoadObserverRef.current.observe(node);
        },
        [fetchNextPage, hasNextPage, isFetchingNextPage, isLoading, supportsAutoLoad]
    );

    useEffect(() => {
        return () => {
            if (autoLoadObserverRef.current) {
                autoLoadObserverRef.current.disconnect();
            }
        };
    }, []);

    const handleEdit = (product) => {
        setSelectedProduct(product);
        setIsModalOpen(true);
    };

    const handleSave = (updatedProduct) => {
        saveMutation.mutate({
            id: updatedProduct._id,
            payload: updatedProduct.payload,
        });
    };

    const handleDelete = (productId) => {
        setIsDeleteModalOpen(true);
        setSelectedProduct(products.find((p) => p._id === productId));
    };

    const confirmDelete = (productId) => {
        deleteMutation.mutate(productId);
    };

    const handleQuickView = (product) => {
        setQuickViewProduct(product);
        setIsQuickViewOpen(true);
    };

    const handleAddToCart = (product) => {
        setAddingItems((prev) => ({ ...prev, [product._id]: true }));

        dispatch({
            type: "ADD_ITEM",
            id: product._id,
            image: getProductImage(product),
            name: product.name,
            mrp: product.mrp,
            price: product.price,
        });

        trackAddToCart(product);

        // Simulating loading callback state
        setTimeout(() => {
            setAddingItems((prev) => ({ ...prev, [product._id]: false }));
            addNotification({
                title: "Added to Cart!",
                message: `${product.name} has been added to your cart.`,
                type: "success",
                container: "top-right",
                dismiss: { duration: 3000 },
            });
        }, 650);
    };

    const handleDetails = (productId) => {
        if (!productId) return;
        navigate(`/product/${productId}`);
    };

    const clearFilters = () => {
        setSearchTerm("");
        setSelectedBrand("");
        setSelectedCategory(category || "");
        setSortBy("featured");
        setMinPrice("");
        setMaxPrice("");
        setShowInStockOnly(false);
    };

    const handleNewProductChange = (e) => {
        const { name, value } = e.target;
        setNewProduct((prev) => ({ ...prev, [name]: value }));
    };

    const handleNewProductImageChange = (e) => {
        const file = e.target.files?.[0] || null;
        setNewProductImage(file);
        setNewProductPreview(file ? URL.createObjectURL(file) : "");
    };

   const handleAddNewProduct = (e) => {
    e.preventDefault();

    const productData = new FormData();

    productData.append("name", newProduct.name);
    productData.append("mrp", newProduct.mrp);
    productData.append("price", newProduct.bestBuyPrice);
    productData.append("category", newProduct.category);
    productData.append("model", newProduct.model);
    productData.append("description", newProduct.description);
    productData.append("keywords", newProduct.keywords);
    productData.append("brand", newProduct.brand);
    productData.append("capacity", newProduct.capacity);
    productData.append("stock", newProduct.stock);

    if (newProductImage) {
        productData.append("image", newProductImage);
    } else if (newProduct.image) {
        productData.append("images", newProduct.image);
    }

    addMutation.mutate(productData);
};


/* ===========================================================
   SOCKET.IO REAL-TIME PRODUCT UPDATES
   =========================================================== */

useEffect(() => {
    const handleProductCreated = (product) => {
        console.log("🟢 SOCKET: Product created:", product);

        if (!product?._id) {
            console.warn("Product created event has no _id:", product);
            return;
        }

        // Update UI immediately
        addProductToQueries(product);

        // Clear secondary catalog cache
        clearCatalogCache().catch((err) => {
            console.error("Failed to clear catalog cache:", err);
        });
    };


    const handleProductUpdated = (product) => {
        console.log("🟡 SOCKET: Product updated:", product);

        if (!product?._id) {
            console.warn("Product updated event has no _id:", product);
            return;
        }

        // Update UI immediately
        updateProductInQueries(product);

        // Clear secondary catalog cache
        clearCatalogCache().catch((err) => {
            console.error("Failed to clear catalog cache:", err);
        });
    };


    const handleProductDeleted = (payload) => {
        const productId =
            typeof payload === "string"
                ? payload
                : payload?.productId || payload?._id;

        console.log("🔴 SOCKET: Product deleted:", productId);

        if (!productId) {
            console.warn(
                "productDeleted event received without productId:",
                payload
            );
            return;
        }

        // Remove from UI immediately
        removeProductFromQueries(productId);

        // Clear secondary catalog cache
        clearCatalogCache().catch((err) => {
            console.error("Failed to clear catalog cache:", err);
        });
    };


    socket.on("productCreated", handleProductCreated);
    socket.on("productUpdated", handleProductUpdated);
    socket.on("productDeleted", handleProductDeleted);


    console.log("🔌 Product Socket.IO listeners registered");


    return () => {
        socket.off("productCreated", handleProductCreated);
        socket.off("productUpdated", handleProductUpdated);
        socket.off("productDeleted", handleProductDeleted);

        console.log("🔌 Product Socket.IO listeners removed");
    };
}, [
    addProductToQueries,
    updateProductInQueries,
    removeProductFromQueries,
]);


/* ===========================================================
   ERROR STATE
   =========================================================== */

if (isError) {
    return (
        <div className="error-container">
            <div>
                Error: {error.message || "Failed to load products."}
            </div>

            <button onClick={() => refetch()}>
                Retry
            </button>
        </div>
    );
}
    return (
        <>
            <PageSeo
                title={pageTitle}
                description={pageDescription}
                canonicalPath={canonicalPath}
                breadcrumbs={breadcrumbs}
            />
            <Header />
            <Breadcrumbs items={breadcrumbs} />

            {isFetching && !isFetchingNextPage && (
                <div className="slow-loading-banner">
                    <span className="loading-pulse-dot"></span>
                    Syncing product data...
                </div>
            )}

            <div className="products-hero-section">
                <div className="slider-wrapper slider-wrapper--editorial">
                    <img
                        src={activeHeroSlide.image}
                        alt={selectedCategory ? formatCategoryLabel(selectedCategory) : activeHeroSlide.accentTitle}
                        width="1600"
                        height="520"
                        loading="eager"
                        onError={(e) => {
                            e.currentTarget.onerror = null;
                            e.currentTarget.src = activeHeroSlide.fallback || HERO_IMAGES[currentSlide % HERO_IMAGES.length];
                        }}
                        className="slider-image-new slider-image-light"
                    />
                    <div className="slider-overlay slider-overlay--light">
                        <div className="hero-editorial-right">
                            <span className="hero-range-kicker">{activeHeroSlide.eyebrow}</span>
                            <h1 className="hero-search-title hero-search-title--light">
                                {selectedCategory
                                    ? formatCategoryLabel(selectedCategory)
                                    : activeHeroSlide.accentTitle}
                            </h1>
                            <p className="hero-search-subtitle hero-search-subtitle--light">
                                {activeHeroSlide.subline} · Authorized in Birgunj, Nepal
                            </p>
                            <div className="search-bar-wrapper search-bar-wrapper--light">
                                <Search className="search-icon" size={18} />
                                <input
                                    type="text"
                                    placeholder="Search for ACs, refrigerators, TVs..."
                                    value={searchTerm}
                                    onChange={(e) => setSearchTerm(e.target.value)}
                                    className="search-bar-input"
                                />
                                {searchTerm && (
                                    <button className="search-clear-btn" onClick={() => setSearchTerm("")} aria-label="Clear search">
                                        <X size={16} />
                                    </button>
                                )}
                            </div>
                        </div>
                    </div>

                    <button
                        type="button"
                        className="products-hero-arrow left"
                        onClick={() =>
                            setCurrentSlide((prev) => (prev - 1 + PRODUCT_HERO_SLIDES.length) % PRODUCT_HERO_SLIDES.length)
                        }
                        aria-label="Previous slide"
                    >
                        <ChevronLeft size={20} />
                    </button>
                    <button
                        type="button"
                        className="products-hero-arrow right"
                        onClick={() =>
                            setCurrentSlide((prev) => (prev + 1) % PRODUCT_HERO_SLIDES.length)
                        }
                        aria-label="Next slide"
                    >
                        <ChevronRight size={20} />
                    </button>
                </div>
            </div>

            <div className="home-main">
                {/* Centered Heading + 3-Column Visual Showcase (Matching Reference Design) */}
                <section className="products-showcase-section" aria-label="Featured showcase">
                    <h2 className="products-showcase-heading">
                        {selectedCategory ? formatCategoryLabel(selectedCategory) : "Appliances & Electronics"}
                    </h2>

                    <div className="products-showcase-trio">
                        {selectedCategory && showcaseProducts.length > 0
                            ? showcaseProducts.map((item) => (
                                  <button
                                      key={item._id}
                                      type="button"
                                      className="showcase-trio-card"
                                      onClick={() => handleDetails(item.slug || item._id)}
                                  >
                                      <div className="showcase-trio-img-wrap">
                                          <img
                                              src={getImageSrc(getProductImage(item), placeholderImage)}
                                              alt={item.name}
                                              loading="lazy"
                                              onError={(e) => {
                                                  e.currentTarget.onerror = null;
                                                  e.currentTarget.src = placeholderImage;
                                              }}
                                          />
                                      </div>
                                      <div className="showcase-trio-caption">
                                          <strong>{item.name}</strong>
                                          <span>{formatCurrency(item.price)}</span>
                                      </div>
                                  </button>
                              ))
                            : SHOWCASE_TRIO_CATEGORIES.map((cat) => (
                                  <button
                                      key={cat.slug}
                                      type="button"
                                      className="showcase-trio-card"
                                      onClick={() => {
                                          setSelectedCategory(cat.slug);
                                          navigate(`/products/${cat.slug}`);
                                      }}
                                  >
                                      <div className="showcase-trio-img-wrap">
                                          <img
                                              src={cat.image}
                                              alt={cat.title}
                                              loading="lazy"
                                              onError={(e) => {
                                                  e.currentTarget.onerror = null;
                                                  e.currentTarget.src = cat.fallback;
                                              }}
                                          />
                                      </div>
                                      <div className="showcase-trio-caption">
                                          <strong>{cat.title}</strong>
                                          <span>{cat.subtitle}</span>
                                      </div>
                                  </button>
                              ))}
                    </div>
                </section>

                <div className="filter-section">
                    <div className="filter-header">
                        <div>
                            <h2>Catalog Explorer</h2>
                            <p>
                                {sortedProducts.length} results{activeFilterCount > 0 ? ` • ${activeFilterCount} active filters` : ""}
                            </p>
                        </div>
                        <div className="filter-header-buttons">
                            <button className="filter-toggle-btn" onClick={() => setShowFiltersPanel(!showFiltersPanel)}>
                                <SlidersHorizontal size={16} /> {showFiltersPanel ? "Hide Advanced Filters" : "Show Advanced Filters"}
                            </button>
                            <button className="button-secondary clear-filters-btn" onClick={clearFilters}>
                                Clear filters
                            </button>
                        </div>
                    </div>

                    <div className="category-chip-row">
                        <button
                            className={`category-chip ${selectedCategory === "" ? "active" : ""}`}
                            onClick={() => setSelectedCategory("")}
                        >
                            All Categories
                        </button>
                        {categoryOptions.map((item) => (
                            <button
                                key={item}
                                className={`category-chip ${selectedCategory === item ? "active" : ""}`}
                                onClick={() => setSelectedCategory(item)}
                            >
                                {item.replace(/([A-Z])/g, " $1").trim()}
                            </button>
                        ))}
                    </div>

                    {/* Advanced Filters Panel */}
                    <div className={`advanced-filters-panel ${showFiltersPanel ? "show" : ""}`}>
                        <div className="filter-grid">
                            {/* Brand Chips Selection */}
                            <div className="filter-group">
                                <label className="filter-label">Select Brand</label>
                                <div className="brand-chips">
                                    <button
                                        type="button"
                                        className={`brand-chip-btn ${selectedBrand === "" ? "active" : ""}`}
                                        onClick={() => setSelectedBrand("")}
                                    >
                                        All Brands
                                    </button>
                                    {brandOptions.map((brand) => (
                                        <button
                                            key={brand}
                                            type="button"
                                            className={`brand-chip-btn ${selectedBrand === brand ? "active" : ""}`}
                                            onClick={() => setSelectedBrand(brand)}
                                        >
                                            {brand}
                                        </button>
                                    ))}
                                </div>
                            </div>

                            {/* Price range and Stock filter */}
                            <div className="filter-group-row">
                                <div className="filter-group">
                                    <label className="filter-label">Price Range (Rs)</label>
                                    <div className="price-inputs">
                                        <input
                                            type="number"
                                            placeholder="Min"
                                            value={minPrice}
                                            onChange={(e) => setMinPrice(e.target.value)}
                                            className="price-input"
                                            min="0"
                                        />
                                        <span className="price-divider">to</span>
                                        <input
                                            type="number"
                                            placeholder="Max"
                                            value={maxPrice}
                                            onChange={(e) => setMaxPrice(e.target.value)}
                                            className="price-input"
                                            min="0"
                                        />
                                    </div>
                                </div>

                                <div className="filter-group justify-end">
                                    <label className="checkbox-container">
                                        <input
                                            type="checkbox"
                                            checked={showInStockOnly}
                                            onChange={(e) => setShowInStockOnly(e.target.checked)}
                                        />
                                        <span className="checkmark"></span>
                                        In Stock Only
                                    </label>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="filters-row">
                        <div className="filters-sorting">
                            <span>Sort By</span>
                            <select value={sortBy} onChange={(e) => setSortBy(e.target.value)} className="sort-select">
                                <option value="featured">Featured / Default</option>
                                <option value="priceLowToHigh">Price: Low to High</option>
                                <option value="priceHighToLow">Price: High to Low</option>
                                <option value="discountHighToLow">Biggest Savings</option>
                                <option value="nameAToZ">Name: A to Z</option>
                            </select>
                        </div>

                        <div className="results-summary">
                            <span className="badge-status-item">{availableCount} In Stock</span>
                            <span className="badge-status-item muted">{Math.max(sortedProducts.length - availableCount, 0)} Out of Stock</span>
                            <span className="badge-status-item muted">{products.length} Loaded</span>
                        </div>
                    </div>
                </div>
            </div>

            {/* Add Product (Admin only) */}
            {userRole === "admin" && (
                <div className="add-product-button-container">
                    <button
                        onClick={() => setIsAddModalOpen(true)}
                        className="button-primary"
                        disabled={addMutation.isPending}
                    >
                        {addMutation.isPending ? "Adding..." : "Add New Product"}
                    </button>
                </div>
            )}

            {/* Loading Skeletons for Initial Load */}
            {isLoading && (
                <div className="skeleton-grid">
                    {[...Array(8)].map((_, i) => (
                        <div key={i} className="skeleton-card" aria-hidden="true">
                            <div className="skeleton-image-placeholder"></div>
                            <div className="skeleton-body-placeholder">
                                <div className="skeleton-line-placeholder short"></div>
                                <div className="skeleton-line-placeholder long"></div>
                                <div className="skeleton-line-placeholder medium"></div>
                                <div className="skeleton-line-placeholder buttons"></div>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {/* Product List */}
            {!isLoading && (
                <div className="product-grid">
                    {sortedProducts.length > 0 ? (
                        itemsWithBanners.map((item, index) => {

                            const product = item.data;
                            const savings = getSavings(product.mrp, product.price);
                            const isOutOfStock = Number(product.stock) <= 0;
                            const isAdding = addingItems[product._id];
                            const isLowStock = !isOutOfStock && Number(product.stock) <= 3;

                            return (
                                <div
                                    key={product._id}
                                    className={`product-container ${isOutOfStock ? "is-unavailable" : ""}`}
                                >
                                    <div className="product-image-container">
                                        <img
                                            className="product-image"
                                            src={getImageSrc(getProductImage(product), placeholderImage)}
                                            alt={product.name || "Product image"}
                                            width="300"
                                            height="300"
                                            loading="lazy"
                                            onClick={() => handleDetails(product.slug)}
                                            onError={(e) => {
                                                e.currentTarget.onerror = null;
                                                e.currentTarget.src = placeholderImage;
                                            }}
                                        />
                                        {savings && (
                                            <div className="product-discount">
                                                <p>Save {formatCurrency(savings.amount)}</p>
                                            </div>
                                        )}

                                        {/* Quick View Hover Button */}
                                        <button
                                            type="button"
                                            className="quick-view-hover-btn"
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                handleQuickView(product);
                                            }}
                                            aria-label="Quick view"
                                        >
                                            <Eye size={16} />
                                        </button>
                                    </div>

                                    <div className="product-card-body">


                                        <div className="product-meta-row">
                                            <Link to={`/products/brand/${product.brand || "lucky-impex"}`}>
                                                <span className="meta-badge">
                                                    {product.brand || "Lucky Impex"}
                                                </span>
                                            </Link>
                                            <span className="meta-badge muted">{product.category || "General"}</span>
                                        </div>

                                        <div
                                            className="product-name"
                                            onClick={() => handleDetails(product.slug)}
                                        >
                                            {product.name}
                                        </div>

                                        <div className="stock-container-row">
                                            <p className="stock">
                                                <span
                                                    className={`stock-status ${isOutOfStock ? "out-of-stock" : "in-stock"}`}
                                                ></span>
                                                {isOutOfStock ? "Out of stock" : `In stock${product.stock ? ` (${product.stock})` : ""}`}
                                            </p>
                                            {isLowStock && (
                                                <span className="low-stock-warning-badge">Low Stock</span>
                                            )}
                                        </div>

                                        <div className="product-spec-list">
                                            <div className="product-size">Capacity: {product.capacity || "N/A"}</div>
                                            <div className="product-model">Model: {product.model || "N/A"}</div>
                                        </div>

                                        <div className="price-block">
                                            <div className="product-mrp">MRP: {formatCurrency(product.mrp)}</div>
                                            <div className="product-price">
                                                <p>Best Buy: {formatCurrency(product.price)}</p>
                                            </div>
                                            {savings && (
                                                <div className="discount-note">
                                                    {savings.percentage}% off against MRP
                                                </div>
                                            )}
                                        </div>

                                        <p className="product-description-preview">
                                            {product.description || "Product details available on the details page."}
                                        </p>

                                        {userRole === "admin" ? (
                                            <div className="product-actions">
                                                <button
                                                    className="edit-btn action-btn"
                                                    onClick={() => handleEdit(product)}
                                                    disabled={saveMutation.isPending}
                                                >
                                                    Edit
                                                </button>
                                                <button
                                                    className="delete-btn action-btn"
                                                    onClick={() => handleDelete(product._id)}
                                                    disabled={deleteMutation.isPending}
                                                >
                                                    Delete
                                                </button>
                                            </div>
                                        ) : (
                                            <div className="product-actions customer-actions">
                                                <button
                                                    className="details-btn action-btn"
                                                    onClick={() => handleDetails(product.slug)}
                                                    aria-label="Know more"
                                                >
                                                    <Eye size={16} className="details-btn-icon" />

                                                </button>
                                                <button
                                                    className="add-to-cart-button button-primary action-btn"
                                                    onClick={() => handleAddToCart(product)}
                                                    disabled={isOutOfStock || isAdding}
                                                >
                                                    {isAdding ? (
                                                        <span className="adding-loader-text">
                                                            <Check size={14} className="check-icon-spin" /> Adding...
                                                        </span>
                                                    ) : isOutOfStock ? (
                                                        <span className="cart-btn-text">Unavailable</span>
                                                    ) : (
                                                        <>
                                                            <ShoppingCart size={16} className="cart-btn-icon" />

                                                        </>
                                                    )}
                                                </button>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            );
                        })
                    ) : (
                        <div className="no-products-found">
                            <h3>No products found</h3>
                            <p>Try changing the search, brand, or category filters.</p>
                            <button className="button-primary" onClick={clearFilters}>
                                Reset filters
                            </button>
                        </div>
                    )}
                </div>
            )}

            {sortedProducts.length > 0 && hasNextPage && (
                <div ref={autoLoadTriggerRef} className="auto-load-sentinel" aria-hidden="true" />
            )}

            {isFetchingNextPage && (
                <div className="infinite-loader">
                    <span className="loading-pulse-dot"></span>
                    Loading more products...
                </div>
            )}

            {/* Load More Fallback for non-intersection browsers */}
            {!supportsAutoLoad && hasNextPage && (
                <div className="load-more-container">
                    <button
                        className="button-primary"
                        disabled={isFetchingNextPage}
                        onClick={() => fetchNextPage()}
                    >
                        {isFetchingNextPage ? "Loading..." : "Load More"}
                    </button>
                </div>
            )}

            {/* Add Product Modal */}
            <Modal show={isAddModalOpen} onClose={() => setIsAddModalOpen(false)}>
                <h2>Add New Product</h2>
                <form onSubmit={handleAddNewProduct}>
                    <input
                        type="text"
                        name="name"
                        value={newProduct.name}
                        onChange={handleNewProductChange}
                        placeholder="Product Name"
                        required
                    />
                    <input
                        type="text"
                        name="category"
                        value={newProduct.category}
                        onChange={handleNewProductChange}
                        placeholder="Category"
                        required
                    />
                    <input
                        type="number"
                        name="mrp"
                        value={newProduct.mrp}
                        onChange={handleNewProductChange}
                        placeholder="MRP"
                        required
                    />
                    <input
                        type="number"
                        name="bestBuyPrice"
                        value={newProduct.bestBuyPrice}
                        onChange={handleNewProductChange}
                        placeholder="Best Buy Price"
                        required
                    />
                    <input
                        type="text"
                        name="model"
                        value={newProduct.model}
                        onChange={handleNewProductChange}
                        placeholder="Model"
                        required
                    />
                    <textarea
                        name="description"
                        value={newProduct.description}
                        onChange={handleNewProductChange}
                        placeholder="Description"
                        required
                    ></textarea>
                    <div className="product-image-upload">
                        {newProductPreview ? (
                            <img src={newProductPreview} alt="New product preview" className="product-image-preview" />
                        ) : (
                            <div className="product-image-preview empty">Upload image preview</div>
                        )}
                        <input
                            type="file"
                            name="image"
                            accept="image/*"
                            onChange={handleNewProductImageChange}
                            required
                        />
                    </div>
                    <input
                        type="text"
                        name="image"
                        value={newProduct.image}
                        onChange={handleNewProductChange}
                        placeholder="Or image URL"
                    />
                    <input
                        type="text"
                        name="keywords"
                        value={newProduct.keywords}
                        onChange={handleNewProductChange}
                        placeholder="Keywords (comma separated)"
                        required
                    />
                    <input
                        type="text"
                        name="brand"
                        value={newProduct.brand}
                        onChange={handleNewProductChange}
                        placeholder="Brand"
                    />
                    <input
                        type="text"
                        name="capacity"
                        value={newProduct.capacity}
                        onChange={handleNewProductChange}
                        placeholder="Capacity"
                    />
                    <input
                        type="number"
                        name="stock"
                        value={newProduct.stock}
                        onChange={handleNewProductChange}
                        placeholder="Stock"
                    />
                    <button type="submit" className="button-primary" disabled={addMutation.isPending}>
                        {addMutation.isPending ? "Adding..." : "Add Product"}
                    </button>
                </form>
            </Modal>

            {/* Edit Product Modal */}
            <EditProductModal
                product={selectedProduct}
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                onSave={handleSave}
            />

            {/* Product Quick View Modal */}
            <ProductQuickViewModal
                isOpen={isQuickViewOpen}
                product={quickViewProduct}
                onClose={() => setIsQuickViewOpen(false)}
                onAddToCart={handleAddToCart}
            />

            {/* Delete Confirmation Modal */}
            <Modal show={isDeleteModalOpen} onClose={() => setIsDeleteModalOpen(false)}>
                <h3>Are you sure you want to delete this product?</h3>
                <div className="modal-actions">
                    <button
                        onClick={() => confirmDelete(selectedProduct?._id)}
                        className="button-primary"
                        disabled={deleteMutation.isPending}
                    >
                        {deleteMutation.isPending ? "Deleting..." : "Yes, Delete"}
                    </button>
                    <button
                        onClick={() => setIsDeleteModalOpen(false)}
                        className="button-secondary"
                    >
                        Cancel
                    </button>
                </div>
            </Modal>

            <Footer />
            <MobileActionBar />
        </>
    );
};

export default Products;
