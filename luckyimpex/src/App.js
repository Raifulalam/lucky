import React, { useEffect, lazy, Suspense } from "react";
import { BrowserRouter, Navigate, Route, Routes, useParams } from "react-router-dom";

/* CONTEXTS & HELPERS (Static Imports) */
import { legacyAdminRedirects } from "./Pages/Admin/adminRoutes";
import { CartProvider } from "./Components/CreateReducer";
import { UserProvider } from "./Components/UserContext";
import { NotificationProvider } from "./Components/NotificationContext";
import CookieConsentBanner from "./Components/CookieConsentBanner";
import ProtectedRoute from './Components/ProtectedRoutes';
import ErrorBoundary from "./Components/ErrorBoundary";
import GoogleAnalytics from "./Components/GoogleAnalytics";
import siteConfig from "./seo/siteConfig.data.json";

/* PAGES (Lazy Loaded) */
const LoginComponent = lazy(() => import("./Pages/LoginPage/LoginPage"));
const SignUpcomponent = lazy(() => import("./Pages/SignUp/Signup"));
const HomePage = lazy(() => import("./Pages/HomePage/Home"));
const LuckyImpexServicePage = lazy(() => import("./Pages/Service/Service"));
const Products = lazy(() => import("./Pages/Products/Products"));
const Profile = lazy(() => import("./Pages/Profile/Profile"));
const CartComponent = lazy(() => import("./Pages/Cart/Cart"));
const ContactComponent = lazy(() => import("./Pages/Contact/Contact").then(module => ({ default: module.ContactComponent })));
const ProductDetails = lazy(() => import("./Pages/DetailsPage/Details"));
const BrandSearch = lazy(() => import("./Pages/Products/Brandserch"));
const EMI = lazy(() => import("./Pages/EMI/EMI"));
const Exchange = lazy(() => import("./Pages/Exchange/Exchange"));
const StoreComponent = lazy(() => import("./Pages/HomePage/StorePage"));
const OrderPage = lazy(() => import("./Pages/Customer/OrderPage"));
const CustomerReviewPage= lazy(()=> import("./Pages/Reviews/Reviews"))
const ForgotPassword = lazy(() => import("./Pages/Forgot-password/ForgotPassword"));
const ResetPassword = lazy(() => import("./Pages/Forgot-password/resetPass"));
const Wholesale = lazy(() => import("./Pages/Info/Wholesale"));
const Policy = lazy(() => import("./Pages/Info/Policy"));
const CookiesPolicy = lazy(() => import("./Pages/Info/CookiesPolicy"));
const TermsAndConditions = lazy(() => import("./Pages/Info/TermsAndConditions"));
const LegalPolicy = lazy(() => import("./Pages/Info/LegalPolicy"));
const MobileLanding=lazy(()=> import("./Mobile/MobileLanding"))
const MobileProducts=lazy(()=> import("./Mobile/Mobileshop"))

/* ADMIN / EMPLOYEE (Lazy Loaded) */
const Dashboard = lazy(() => import("./Pages/Admin/Dashboard"));
const AdminDashboard = lazy(() => import("./Pages/Admin/AdminDashboard"));
const OrderComponent = lazy(() => import("./Pages/Admin/Orders"));
const ComplaintsComponent = lazy(() => import("./Pages/Admin/Complaints"));
const FeedbackList = lazy(() => import("./Pages/Admin/FeedbackMessage/Feedback"));
const InventoryManagement = lazy(() => import("./Pages/Admin/InventoryManagement"));
const InventoryDashboard = lazy(() => import("./Pages/Admin/InventoryDashboard"));
const StockIn = lazy(() => import("./Pages/Admin/StockIn"));
const StockOut = lazy(() => import("./Pages/Admin/StockOut"));
const StockTransfer = lazy(() => import("./Pages/Admin/StockTransfer"));
const StockAdjustment = lazy(() => import("./Pages/Admin/StockAdjustment"));
const SerialNumberManagement = lazy(() => import("./Pages/Admin/SerialNumberManagement"));
const WarehouseManagement = lazy(() => import("./Pages/Admin/WarehouseManagement"));
const LowStock = lazy(() => import("./Pages/Admin/LowStock"));
const MovementLedger = lazy(() => import("./Pages/Admin/MovementLedger"));
const ReviewPage = lazy(() => import("./Pages/Admin/ReviewComponent"));
const AdminLayout = lazy(() => import("./Pages/Admin/AdminLayout"));
const Reviews = lazy(() => import("./Pages/Admin/Reviews/Reviews"));

const LegacyAboutRedirect = () => <Navigate to="/store" replace />;

const LegacyProductDetailsRedirect = () => {
  const { id } = useParams();
  return <Navigate to={`/product/${id}`} replace />;
};

const ProductsProductsRedirect = () => <Navigate to="/products" replace />;

const CategoryValidator = ({ children }) => {
  const { category } = useParams();
  const validCategories = new Set(siteConfig.categories || []);

  // If category is provided but not in the valid list, redirect to /products
  if (category && !validCategories.has(category)) {
    return <Navigate to="/products" replace />;
  }

  return children;
};

/**
 * Redirect handler for old product slugs after migration.
 * This route attempts to find a product by its old slug and redirects to the new slug.
 * The API should implement a lookup by oldSlug field.
 * After slug migration is complete on the server, this will handle 301 redirects.
 */
const OldSlugRedirect = () => {
  const { slug } = useParams();
  // TODO: Implement API call to look up product by oldSlug
  // For now, redirect to the product page (API will handle the lookup)
  // This requires server-side implementation to find product by oldSlug
  return <Navigate to={`/product/${slug}`} replace />;
};

function App() {
  useEffect(() => {
    if ("scrollRestoration" in window.history) {
      window.history.scrollRestoration = "manual";
    }
  }, []);

  return (
    <ErrorBoundary>
      <NotificationProvider>
        <UserProvider>
          <CartProvider>
            <CookieConsentBanner />
            <BrowserRouter>
              <GoogleAnalytics />
              <Suspense fallback={
                <div style={{
                  minHeight: '100vh',
                  display: 'grid',
                  placeItems: 'center',
                  background: 'var(--color-background)',
                  color: 'var(--color-text-primary)',
                  fontFamily: 'var(--font-family-sans)'
                }}>
                  <div style={{
                    width: 'min(720px, calc(100vw - 40px))',
                    padding: 'var(--space-7)',
                    borderRadius: 'var(--radius-3xl)',
                    background: 'var(--color-surface)',
                    boxShadow: 'var(--shadow-lg)',
                    border: '1px solid var(--color-border)'
                  }}>
                    <div style={{ display: 'grid', gap: 'var(--space-4)' }}>
                      <div style={{ width: '48%', height: '18px', borderRadius: 'var(--radius-full)', background: 'var(--color-slate-200)' }} />
                      <div style={{ width: '72%', height: '34px', borderRadius: 'var(--radius-xl)', background: 'var(--color-slate-200)' }} />
                      <div style={{ display: 'grid', gap: 'var(--space-3)', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))' }}>
                        <div style={{ height: '120px', borderRadius: 'var(--radius-2xl)', background: 'var(--color-slate-100)' }} />
                        <div style={{ height: '120px', borderRadius: 'var(--radius-2xl)', background: 'var(--color-slate-100)' }} />
                        <div style={{ height: '120px', borderRadius: 'var(--radius-2xl)', background: 'var(--color-slate-100)' }} />
                      </div>
                    </div>
                  </div>
                </div>
              }>
                <Routes>
                    {/* ================= PUBLIC ROUTES ================= */}
                    <Route path="/" element={<HomePage />} />
                    <Route path="/login" element={<LoginComponent />} />
                    <Route path="/signup" element={<SignUpcomponent />} />
                    <Route path="/service" element={<LuckyImpexServicePage />} />
                    <Route path="/products" element={<Products />} />
                    <Route path="/products/:category" element={<CategoryValidator><Products /></CategoryValidator>} />
                    <Route path="/products/brand/:brand" element={<BrandSearch />} />
                    <Route path="/product/:id" element={<ProductDetails />} />
                    <Route path="/old-product/:slug" element={<OldSlugRedirect />} />
                    <Route path="/productdetails/:id" element={<LegacyProductDetailsRedirect />} />
                    <Route path="/products/products" element={<ProductsProductsRedirect />} />
                    <Route path="/contact" element={<ContactComponent />} />
                    <Route path="/wholesale" element={<Wholesale />} />
                    <Route path="/forgot-password" element={<ForgotPassword />} />
                    <Route path="/reset-password/:token" element={<ResetPassword />} />
                    <Route path="/delivery-policy" element={<Policy kind="delivery" />} />
                    <Route path="/return-policy" element={<Policy kind="return" />} />
                    <Route path="/warranty-policy" element={<Policy kind="warranty" />} />
                    <Route path="/cookies-policy" element={<CookiesPolicy />} />
                    <Route path="/terms-and-conditions" element={<TermsAndConditions />} />
                    <Route path="/legal-policy" element={<LegalPolicy />} />
                    <Route path="/about" element={<LegacyAboutRedirect />} />
                    <Route path="/store" element={<StoreComponent />} />
                    <Route path="/review" element={<CustomerReviewPage/>}/>
                    <Route path="/reviews" element={<CustomerReviewPage/>}/>
                    <Route path="/mobiles" element={<MobileLanding/>}/>
                    <Route path="/mobiles/all" element={<MobileProducts/>}/>
                    <Route path="/mobiles/catalog" element={<MobileProducts/>}/>
                    <Route path="/mobiles/products" element={<MobileProducts/>}/>
                    <Route path="/mobile products" element={<MobileProducts/>}/>
                    <Route path="/mobile-products" element={<MobileProducts/>}/>
                    <Route path="/mobile/:id" element={<ProductDetails />} />
                    <Route path="/mobiles/:id" element={<ProductDetails />} />

                    {/* ================= USER ROUTES ================= */}
                    <Route
                      path="/cart"
                      element={
                        <ProtectedRoute allowedRoles={["user", "admin"]}>
                          <CartComponent />
                        </ProtectedRoute>
                      }
                    />

                    <Route
                      path="/profile"
                      element={
                        <ProtectedRoute allowedRoles={["user", "admin"]}>
                          <Profile />
                        </ProtectedRoute>
                      }
                    />

                    <Route
                      path="/orderpage"
                      element={
                        <ProtectedRoute allowedRoles={["user"]}>
                          <OrderPage />
                        </ProtectedRoute>
                      }
                    />

                    <Route path="/emi" element={<EMI />} />

                    <Route path="/exchange" element={<Exchange />} />

                    {/* ================= ADMIN ROUTES ================= */}
                    <Route
                      path="/admin"
                      element={
                        <ProtectedRoute allowedRoles={["admin"]}>
                          <AdminLayout />
                        </ProtectedRoute>
                      }
                    >
                      <Route index element={<Dashboard />} />
                      <Route path="users" element={<AdminDashboard />} />
                      <Route path="orders" element={<OrderComponent />} />
                      <Route path="order" element={<Navigate to="/admin/orders" replace />} />
                      <Route path="orders/:orderId" element={<ReviewPage />} />
                      <Route path="order/:orderId" element={<ReviewPage />} />
                      <Route path="complaints" element={<ComplaintsComponent />} />
                      <Route path="feedback" element={<FeedbackList />} />
                      <Route path="inventory" element={<InventoryManagement />} />
                      <Route path="inventory/dashboard" element={<InventoryDashboard />} />
                      <Route path="inventory/stock-in" element={<StockIn />} />
                      <Route path="inventory/stock-out" element={<StockOut />} />
                      <Route path="inventory/transfer" element={<StockTransfer />} />
                      <Route path="inventory/adjustment" element={<StockAdjustment />} />
                      <Route path="inventory/serial-numbers" element={<SerialNumberManagement />} />
                      <Route path="inventory/warehouses" element={<WarehouseManagement />} />
                      <Route path="inventory/low-stock" element={<LowStock />} />
                      <Route path="inventory/movements" element={<MovementLedger />} />
                      <Route path="reviews" element={<Reviews />} />
                    </Route>

                    {legacyAdminRedirects.map((route) => (
                      <Route
                        key={route.from}
                        path={route.from}
                        element={
                          <ProtectedRoute allowedRoles={["admin"]}>
                            <Navigate to={route.to} replace />
                          </ProtectedRoute>
                        }
                      />
                    ))}

                    <Route
                      path="/review/:orderId"
                      element={
                        <ProtectedRoute allowedRoles={["admin"]}>
                          <Navigate to="/admin/orders" replace />
                        </ProtectedRoute>
                      }
                    />
                </Routes>
              </Suspense>
            </BrowserRouter>
          </CartProvider>
        </UserProvider>
      </NotificationProvider>
    </ErrorBoundary>
  );
}

export default App;
