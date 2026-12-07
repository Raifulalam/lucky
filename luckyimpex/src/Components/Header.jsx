import React, { useContext, useEffect, useMemo, useRef, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import {
    AirVent,
    Award,
    Bell,
    Building2,
    ChevronDown,
    CreditCard,
    Flame,
    Home as HomeIcon,
    LayoutDashboard,
    LogOut,
    Menu,
    MessageCircle,
    Package,
    Phone,
    RefreshCw,
    Refrigerator,
    Search,
    ShoppingBag,
    Smartphone,
    Sparkles,
    Star,
    Store,
    Tv,
    User,
    WashingMachine,
    Wind,
    Wrench,
    X,
} from "lucide-react";
import { UserContext } from "./UserContext";
import { useNotification } from "./NotificationContext";
import { useCartState } from "./CreateReducer";
import { useWholesale } from "./WholesaleContext";
import luckyLogo from "../Images/lucky-logo.png";
import CartDrawer from "./CartDrawer";
import "./Header.css";

const PHONE_DISPLAY = "051-531789";
const PHONE_HREF = "tel:+977051531789";
const WHATSAPP_HREF =
    "https://wa.me/9779802594022?text=Hello%20Lucky%20Impex%2C%20I%20would%20like%20to%20enquire%20about%20a%20product.";

const APPLIANCE_ITEMS = [
    { label: "Air Conditioners", desc: "Split & Inverter ACs", to: "/products/AirConditioners", icon: AirVent },
    { label: "Refrigerators", desc: "Single & Double Door", to: "/products/Refrigerators", icon: Refrigerator },
    { label: "Washing Machines", desc: "Front & Top Load", to: "/products/WashingMachines", icon: WashingMachine },
    { label: "Smart LED TVs", desc: "4K, Google & Android TV", to: "/products/LEDTelevisions", icon: Tv },
    { label: "Kitchen Appliances", desc: "Mixers, Ovens & Chimneys", to: "/products/KitchenAppliances", icon: Flame },
    { label: "Home Appliances", desc: "Fans, Irons & Geysers", to: "/products/HomeAppliances", icon: HomeIcon },
    { label: "Air Coolers", desc: "Desert & Room Coolers", to: "/products/AirCooler", icon: Wind },
    { label: "Chest Freezers", desc: "Commercial Cooling", to: "/products/ChestFreezer", icon: Package },
];

const BRAND_ITEMS = [
    { label: "LG", desc: "Authorized Dealer", to: "/products/brand/LG" },
    { label: "Samsung", desc: "Official Electronics", to: "/products/brand/Samsung" },
    { label: "Whirlpool", desc: "Home Appliances", to: "/products/brand/Whirlpool" },
    { label: "Haier", desc: "Smart Cooling & Wash", to: "/products/brand/Haier" },
    { label: "CG", desc: "CG Digital Nepal", to: "/products/brand/CG" },
    { label: "Videocon", desc: "TVs & Appliances", to: "/products/brand/Videocon" },
    { label: "Skyworth", desc: "Google & Smart TVs", to: "/products/brand/Skyworth" },
    { label: "Symphony", desc: "Air Coolers", to: "/products/brand/Symphony" },
    { label: "Bajaj", desc: "Kitchen & Fans", to: "/products/brand/Bajaj" },
];

const NAV_DROPDOWNS = [
    {
        id: "appliances",
        label: "Appliances",
        to: "/products",
        layout: "mega",
        items: APPLIANCE_ITEMS,
        footerLink: { label: "Browse all products", to: "/products" },
    },
    {
        id: "brands",
        label: "Brands",
        to: "/products",
        layout: "brands",
        items: BRAND_ITEMS,
        footerLink: { label: "Explore all brands", to: "/products" },
    },
    {
        id: "mobiles",
        label: "Mobiles",
        to: "/mobiles",
        badge: "New",
        layout: "list",
        items: [
            { label: "Mobile Showcase", desc: "Latest 5G & budget phones", to: "/mobiles", icon: Smartphone },
            { label: "All Smartphones", desc: "Compare specs & prices", to: "/mobiles/all", icon: Sparkles },
            { label: "Mobile Catalog", desc: "Full smartphone directory", to: "/mobiles/catalog", icon: Package },
            { label: "Exchange Old Phone", desc: "Instant trade-in value", to: "/exchange", icon: RefreshCw },
        ],
    },
    {
        id: "services",
        label: "Services",
        to: "/service",
        layout: "list",
        items: [
            { label: "0% Down EMI", desc: "Instant easy financing", to: "/emi", icon: CreditCard },
            { label: "Service Center", desc: "Authorized repair & warranty", to: "/service", icon: Wrench },
            { label: "Exchange Program", desc: "Upgrade old appliances", to: "/exchange", icon: RefreshCw },
            { label: "Wholesale / B2B", desc: "Bulk dealer pricing", to: "/wholesale", icon: Building2 },
        ],
    },
    {
        id: "showroom",
        label: "Showroom",
        to: "/store",
        layout: "list",
        items: [
            { label: "Birgunj Showroom", desc: "Ghantaghar Link Road", to: "/store", icon: Store },
            { label: "Customer Reviews", desc: "Verified buyer feedback", to: "/reviews", icon: Star },
            { label: "Contact & Support", desc: "Call, WhatsApp or visit", to: "/contact", icon: MessageCircle },
        ],
    },
];

const EMPTY_CART = [];

const Header = () => {
    const { user, logout } = useContext(UserContext);
    const { unreadNotificationCount, panelOpen, setPanelOpen } = useNotification();
    const { isWholesale, toggleMode } = useWholesale();
    const navigate = useNavigate();
    const location = useLocation();

    const [menuOpen, setMenuOpen] = useState(false);
    const [cartOpen, setCartOpen] = useState(false);
    const [searchQuery, setSearchQuery] = useState("");
    const [openDropdown, setOpenDropdown] = useState(null);
    const [accountOpen, setAccountOpen] = useState(false);
    const [mobileAccordion, setMobileAccordion] = useState("appliances");

    const closeTimerRef = useRef(null);
    const accountTimerRef = useRef(null);
    const headerRef = useRef(null);

    const isAdmin = user?.role === "admin";
    const cart = useCartState() || EMPTY_CART;
    const cartQty = useMemo(() => cart.reduce((total, item) => total + (item.quantity || 1), 0), [cart]);

    // Close menus on route change
    useEffect(() => {
        setMenuOpen(false);
        setOpenDropdown(null);
        setAccountOpen(false);
    }, [location.pathname]);

    // Close dropdowns on Escape or outside click
    useEffect(() => {
        const handleKeyDown = (event) => {
            if (event.key === "Escape") {
                setOpenDropdown(null);
                setAccountOpen(false);
                setMenuOpen(false);
            }
        };
        const handleClickOutside = (event) => {
            if (headerRef.current && !headerRef.current.contains(event.target)) {
                setOpenDropdown(null);
                setAccountOpen(false);
            }
        };
        document.addEventListener("keydown", handleKeyDown);
        document.addEventListener("mousedown", handleClickOutside);
        return () => {
            document.removeEventListener("keydown", handleKeyDown);
            document.removeEventListener("mousedown", handleClickOutside);
        };
    }, []);

    // Lock body scroll when mobile drawer is open
    useEffect(() => {
        if (!menuOpen) return undefined;
        const previous = document.body.style.overflow;
        document.body.style.overflow = "hidden";
        return () => {
            document.body.style.overflow = previous;
        };
    }, [menuOpen]);

    useEffect(() => {
        return () => {
            if (closeTimerRef.current) clearTimeout(closeTimerRef.current);
            if (accountTimerRef.current) clearTimeout(accountTimerRef.current);
        };
    }, []);

    const handleNavMouseEnter = (id) => {
        if (closeTimerRef.current) clearTimeout(closeTimerRef.current);
        setAccountOpen(false);
        setOpenDropdown(id);
    };

    const handleNavMouseLeave = () => {
        closeTimerRef.current = setTimeout(() => {
            setOpenDropdown(null);
        }, 140);
    };

    const handleAccountMouseEnter = () => {
        if (accountTimerRef.current) clearTimeout(accountTimerRef.current);
        setOpenDropdown(null);
        setAccountOpen(true);
    };

    const handleAccountMouseLeave = () => {
        accountTimerRef.current = setTimeout(() => {
            setAccountOpen(false);
        }, 140);
    };

    const handleSearchSubmit = (event) => {
        event.preventDefault();
        const query = searchQuery.trim();
        if (query) {
            navigate(`/products?search=${encodeURIComponent(query)}`);
            setMenuOpen(false);
        }
    };

    const handleCartClick = (event) => {
        if (location.pathname !== "/cart") {
            event.preventDefault();
            setCartOpen(true);
        }
    };

    const handleLogout = () => {
        logout();
        setMenuOpen(false);
        setAccountOpen(false);
        navigate("/");
    };

    const isNavActive = (group) => {
        if (location.pathname === group.to) return true;
        return group.items?.some((item) => location.pathname === item.to);
    };

    return (
        <>
            <header className="site-header" ref={headerRef}>
                <div className="sh-row">
                    {/* Mobile Menu Trigger (Left on mobile) */}
                    <button
                        type="button"
                        className="sh-icon sh-burger"
                        onClick={() => setMenuOpen((prev) => !prev)}
                        aria-label={menuOpen ? "Close menu" : "Open menu"}
                        aria-expanded={menuOpen}
                    >
                        {menuOpen ? <X size={22} /> : <Menu size={22} />}
                    </button>

                    {/* Left Desktop Navigation with Dropdowns */}
                    <nav className="sh-nav" aria-label="Main navigation">
                        {NAV_DROPDOWNS.map((group) => {
                            const isOpen = openDropdown === group.id;
                            const active = isNavActive(group);
                            return (
                                <div
                                    key={group.id}
                                    className={`sh-nav-item ${isOpen ? "is-open" : ""}`}
                                    onMouseEnter={() => handleNavMouseEnter(group.id)}
                                    onMouseLeave={handleNavMouseLeave}
                                >
                                    {group.badge && (
                                        <span className="sh-nav-pill-badge">{group.badge}</span>
                                    )}
                                    <button
                                        type="button"
                                        className={`sh-nav-trigger ${active ? "is-active" : ""}`}
                                        aria-expanded={isOpen}
                                        aria-haspopup="true"
                                        onClick={() =>
                                            setOpenDropdown((prev) => (prev === group.id ? null : group.id))
                                        }
                                    >
                                        <span>{group.label}</span>
                                        <ChevronDown size={14} className="sh-chevron" aria-hidden="true" />
                                    </button>

                                    {isOpen && (
                                        <div
                                            className={`sh-dropdown sh-dropdown--${group.layout}`}
                                            role="menu"
                                            aria-label={`${group.label} submenu`}
                                        >
                                            {group.layout === "brands" ? (
                                                <div className="sh-dropdown-brands">
                                                    {group.items.map((brand) => (
                                                        <Link
                                                            key={brand.to}
                                                            to={brand.to}
                                                            className="sh-brand-item"
                                                            role="menuitem"
                                                            onClick={() => setOpenDropdown(null)}
                                                        >
                                                            <img
                                                                src={`/${brand.label.toLowerCase()}.png`}
                                                                alt=""
                                                                onError={(e) => {
                                                                    e.currentTarget.style.display = "none";
                                                                }}
                                                            />
                                                            <div>
                                                                <strong>{brand.label}</strong>
                                                                <span>{brand.desc}</span>
                                                            </div>
                                                        </Link>
                                                    ))}
                                                </div>
                                            ) : (
                                                <div className="sh-dropdown-grid">
                                                    {group.items.map((item) => {
                                                        const Icon = item.icon;
                                                        return (
                                                            <Link
                                                                key={item.to}
                                                                to={item.to}
                                                                className="sh-dropdown-link"
                                                                role="menuitem"
                                                                onClick={() => setOpenDropdown(null)}
                                                            >
                                                                <span className="sh-dropdown-icon">
                                                                    <Icon size={17} />
                                                                </span>
                                                                <span className="sh-dropdown-copy">
                                                                    <strong>{item.label}</strong>
                                                                    <span>{item.desc}</span>
                                                                </span>
                                                            </Link>
                                                        );
                                                    })}
                                                </div>
                                            )}

                                            {group.footerLink && (
                                                <div className="sh-dropdown-footer">
                                                    <Link
                                                        to={group.footerLink.to}
                                                        onClick={() => setOpenDropdown(null)}
                                                    >
                                                        <span>{group.footerLink.label}</span>
                                                        <Award size={15} />
                                                    </Link>
                                                </div>
                                            )}
                                        </div>
                                    )}
                                </div>
                            );
                        })}
                    </nav>

                    {/* Center Brand Signature Logo */}
                    <Link to="/" className="sh-logo" aria-label="Lucky Impex home">
                        <img src={luckyLogo} alt="" width="30" height="30" />
                        <span className="sh-logo-wordmark">
                            Lucky Impex<span className="sh-logo-dot">.</span>
                        </span>
                    </Link>

                    {/* Right Search + Bag Pill & Quick Controls */}
                    <div className="sh-right">
                        <div className="sh-search-cart-pill">
                            <form className="sh-search-pill-form" onSubmit={handleSearchSubmit} role="search">
                                <Search size={16} className="sh-search-pill-icon" aria-hidden="true" />
                                <input
                                    type="search"
                                    value={searchQuery}
                                    onChange={(event) => setSearchQuery(event.target.value)}
                                    placeholder="Search"
                                    aria-label="Search products, brands or models"
                                />
                            </form>

                            {!isAdmin && (
                                <Link
                                    to="/cart"
                                    className="sh-pill-bag"
                                    aria-label={`Cart, ${cartQty} items`}
                                    onClick={handleCartClick}
                                >
                                    <ShoppingBag size={18} />
                                    <span className="sh-pill-bag-badge">{cartQty}</span>
                                </Link>
                            )}
                        </div>

                        {location.pathname === "/" && (
                            <button
                                type="button"
                                className={`sh-mode ${isWholesale ? "is-wholesale" : ""}`}
                                onClick={toggleMode}
                                aria-pressed={isWholesale}
                                title="Switch between retail and wholesale view"
                            >
                                {isWholesale ? <Building2 size={14} /> : <ShoppingBag size={14} />}
                                <span>{isWholesale ? "Wholesale" : "Retail"}</span>
                            </button>
                        )}

                        {user && (
                            <button
                                type="button"
                                className={`sh-icon ${panelOpen ? "is-active" : ""}`}
                                onClick={() => setPanelOpen((prev) => !prev)}
                                aria-label="Notifications"
                            >
                                <Bell size={18} />
                                {unreadNotificationCount > 0 && (
                                    <span className="sh-badge">
                                        {unreadNotificationCount > 99 ? "99+" : unreadNotificationCount}
                                    </span>
                                )}
                            </button>
                        )}

                        {/* Account Dropdown */}
                        <div
                            className="sh-account-wrap"
                            onMouseEnter={handleAccountMouseEnter}
                            onMouseLeave={handleAccountMouseLeave}
                        >
                            {user ? (
                                <button
                                    type="button"
                                    className={`sh-icon sh-account-btn ${accountOpen ? "is-active" : ""}`}
                                    aria-label="Account menu"
                                    aria-expanded={accountOpen}
                                    aria-haspopup="true"
                                    onClick={() => setAccountOpen((prev) => !prev)}
                                >
                                    <User size={18} />
                                </button>
                            ) : (
                                <Link to="/login" className="sh-signin">
                                    Sign in
                                </Link>
                            )}

                            {user && accountOpen && (
                                <div className="sh-account-dropdown" role="menu">
                                    <div className="sh-account-head">
                                        <strong>{user.name || "Account"}</strong>
                                        <span>{user.email || (isAdmin ? "Administrator" : "Customer")}</span>
                                    </div>
                                    <Link
                                        to={isAdmin ? "/admin" : "/profile"}
                                        role="menuitem"
                                        onClick={() => setAccountOpen(false)}
                                    >
                                        {isAdmin ? <LayoutDashboard size={15} /> : <User size={15} />}
                                        <span>{isAdmin ? "Admin Dashboard" : "My Profile"}</span>
                                    </Link>
                                    {!isAdmin && (
                                        <Link
                                            to="/orderpage"
                                            role="menuitem"
                                            onClick={() => setAccountOpen(false)}
                                        >
                                            <Package size={15} />
                                            <span>My Orders</span>
                                        </Link>
                                    )}
                                    <button type="button" role="menuitem" onClick={handleLogout}>
                                        <LogOut size={15} />
                                        <span>Sign out</span>
                                    </button>
                                </div>
                            )}
                        </div>
                    </div>
                </div>

                {/* Mobile Search Row */}
                <div className="sh-search-mobile">
                    <form className="sh-search-mobile-form" onSubmit={handleSearchSubmit} role="search">
                        <Search size={16} aria-hidden="true" />
                        <input
                            type="search"
                            value={searchQuery}
                            onChange={(event) => setSearchQuery(event.target.value)}
                            placeholder="Search TVs, ACs, fridges, brands..."
                            aria-label="Search products"
                        />
                        <button type="submit">Go</button>
                    </form>
                </div>
            </header>

            {/* Mobile Drawer with Expandable Dropdown Accordions */}
            {menuOpen && (
                <div className="sh-menu-layer">
                    <button
                        type="button"
                        className="sh-backdrop"
                        aria-label="Close menu"
                        onClick={() => setMenuOpen(false)}
                    />
                    <aside className="sh-menu" aria-label="Menu">
                        <div className="sh-menu-header">
                            <div className="sh-menu-brand">
                                <img src={luckyLogo} alt="Lucky Impex" className="sh-menu-logo" />
                                <h2 className="sh-menu-title">Lucky Impex.</h2>
                            </div>
                            <button
                                type="button"
                                className="sh-menu-close"
                                onClick={() => setMenuOpen(false)}
                                aria-label="Close menu"
                            >
                                <X size={20} />
                            </button>
                        </div>

                        <div className="sh-menu-accordions">
                            {NAV_DROPDOWNS.map((group) => {
                                const expanded = mobileAccordion === group.id;
                                return (
                                    <div key={group.id} className="sh-mobile-group">
                                        <button
                                            type="button"
                                            className={`sh-mobile-group-btn ${expanded ? "is-open" : ""}`}
                                            aria-expanded={expanded}
                                            onClick={() =>
                                                setMobileAccordion((prev) => (prev === group.id ? null : group.id))
                                            }
                                        >
                                            <span className="sh-mobile-group-label">
                                                {group.label}
                                                {group.badge && (
                                                    <span className="sh-mobile-badge">{group.badge}</span>
                                                )}
                                            </span>
                                            <ChevronDown size={16} className="sh-chevron" />
                                        </button>
                                        {expanded && (
                                            <div className="sh-mobile-sublinks">
                                                {group.items.map((item) => (
                                                    <Link
                                                        key={item.to}
                                                        to={item.to}
                                                        onClick={() => setMenuOpen(false)}
                                                    >
                                                        {item.label}
                                                    </Link>
                                                ))}
                                                {group.footerLink && (
                                                    <Link
                                                        to={group.footerLink.to}
                                                        className="sh-mobile-viewall"
                                                        onClick={() => setMenuOpen(false)}
                                                    >
                                                        {group.footerLink.label} →
                                                    </Link>
                                                )}
                                            </div>
                                        )}
                                    </div>
                                );
                            })}
                        </div>

                        <div className="sh-menu__contact">
                            <a href={PHONE_HREF}>
                                <Phone size={16} /> <span>Call {PHONE_DISPLAY}</span>
                            </a>
                            <a href={WHATSAPP_HREF} target="_blank" rel="noopener noreferrer">
                                <MessageCircle size={16} /> <span>WhatsApp us</span>
                            </a>
                            {user ? (
                                <button type="button" onClick={handleLogout}>
                                    <LogOut size={16} /> <span>Log out</span>
                                </button>
                            ) : (
                                <Link to="/login" onClick={() => setMenuOpen(false)}>
                                    <User size={16} /> <span>Sign in / Register</span>
                                </Link>
                            )}
                        </div>
                    </aside>
                </div>
            )}

            <CartDrawer isOpen={cartOpen} onClose={() => setCartOpen(false)} />
        </>
    );
};

export default Header;
