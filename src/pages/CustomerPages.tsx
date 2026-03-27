import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { api } from "../services/api";
import { ProductImage } from "../components/ProductImage";
import { QuantityStepper } from "../components/QuantityStepper";
import { Pagination } from "../components/Pagination";
import { useAppDispatch, useAppSelector } from "../store";
import {
  addToCart as addToCartThunk,
  fetchCart,
  removeFromCart,
  updateCartQuantity,
} from "../store/slices/cartSlice";
import { showToast } from "../store/slices/uiSlice";
import type { CartItem, Order, PaginatedResponse, PaginationMeta, Product } from "../types";

function quantityInCart(items: CartItem[], productId: string): number {
  const item = items.find((row) => String(row.productId) === String(productId));
  return item?.quantity ?? 0;
}

export function HomePage() {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const user = useAppSelector((state) => state.auth.user);
  const cartItems = useAppSelector((state) => state.cart.items);
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [busyProductId, setBusyProductId] = useState<string | null>(null);
  const [pageMeta, setPageMeta] = useState<PaginationMeta | null>(null);
  const [page, setPage] = useState(1);

  useEffect(() => {
    setLoading(true);
    void api
      .get(`/api/products?page=${page}&limit=12`)
      .then((response) => {
        const payload = response.data as PaginatedResponse<Product>;
        setProducts(payload.data);
        setPageMeta(payload.pagination);
      })
      .finally(() => setLoading(false));
  }, [page]);

  useEffect(() => {
    if (user?.role === "customer") {
      void dispatch(fetchCart());
    }
  }, [dispatch, user?.role]);

  const setProductQuantity = async (product: Product, nextQty: number): Promise<void> => {
    if (!user || user.role !== "customer") {
      dispatch(showToast({ type: "warning", message: "Please login as a customer to manage your cart." }));
      return;
    }
    if (nextQty < 0) return;
    if (nextQty > product.stockQty) {
      dispatch(
        showToast({
          type: "warning",
          message: `Only ${product.stockQty} units available.`,
        })
      );
      return;
    }
    setBusyProductId(product._id);
    try {
      if (nextQty === 0) {
        await dispatch(updateCartQuantity({ productId: product._id, quantity: 0 })).unwrap();
      } else {
        await dispatch(updateCartQuantity({ productId: product._id, quantity: nextQty })).unwrap();
      }
    } catch {
      dispatch(showToast({ type: "error", message: "Could not update cart." }));
    } finally {
      setBusyProductId(null);
    }
  };

  const addFirstUnit = async (product: Product): Promise<void> => {
    if (!user) {
      dispatch(showToast({ type: "warning", message: "Please login to add items to cart." }));
      return;
    }
    if (user.role !== "customer") {
      dispatch(showToast({ type: "warning", message: "Only customers can add items to the cart." }));
      return;
    }
    setBusyProductId(product._id);
    try {
      await dispatch(addToCartThunk({ productId: product._id, quantity: 1 })).unwrap();
      dispatch(showToast({ type: "success", message: "Added to cart." }));
    } catch {
      dispatch(showToast({ type: "error", message: "Failed to add item to cart." }));
    } finally {
      setBusyProductId(null);
    }
  };

  if (loading) {
    return <div className="loading">Loading products...</div>;
  }

  return (
    <section>
      <div className="page-header">
        <h1 className="page-title">Discover Products</h1>
        <p className="page-subtitle">Browse our curated collection of quality products</p>
      </div>
      {products.length === 0 ? (
        <div className="empty-state">
          <div className="empty-state-icon">📦</div>
          <p>No products available at the moment</p>
        </div>
      ) : (
        <>
          <div style={{ marginBottom: "1rem" }}>
            {pageMeta && <Pagination meta={pageMeta} onPageChange={(next) => setPage(next)} />}
          </div>
          <div className="grid">
            {products.map((product) => {
            const inCart = quantityInCart(cartItems, product._id);
            const busy = busyProductId === product._id;
            return (
              <article key={product._id} className="card product-card">
                <div className="product-image-wrap">
                  <ProductImage src={product.imageUrl} alt={product.name} />
                </div>
                <div className="card-body">
                  <h3 className="product-title">{product.name}</h3>
                  <p className="product-description">{product.description}</p>
                  <div style={{ display: "flex", gap: "0.5rem", marginBottom: "0.5rem", flexWrap: "wrap" }}>
                    <span className="badge badge-primary">{product.category}</span>
                    <span className={`stock-badge ${product.stockQty > 10 ? "in-stock" : "low-stock"}`}>
                      {product.stockQty > 0 ? `${product.stockQty} in stock` : "Out of stock"}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => navigate(`/customer/products/${product._id}`)}
                    className="btn btn-secondary btn-sm"
                    style={{ alignSelf: "flex-start" }}
                  >
                    View Details
                  </button>
                  <div className="product-footer" style={{ flexWrap: "wrap", gap: "0.75rem" }}>
                    <span className="price">${product.price}</span>
                    {user?.role === "customer" && (
                      <>
                        {inCart === 0 ? (
                          <button
                            type="button"
                            onClick={() => void addFirstUnit(product)}
                            className="btn btn-primary btn-sm"
                            disabled={product.stockQty === 0 || busy}
                          >
                            {busy ? "..." : "Add to Cart"}
                          </button>
                        ) : (
                          <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", flexWrap: "wrap" }}>
                            <QuantityStepper
                              quantity={inCart}
                              max={product.stockQty}
                              disabled={busy}
                              compact
                              onChange={(next) => void setProductQuantity(product, next)}
                            />
                            <button
                              type="button"
                              onClick={() => navigate("/customer/cart")}
                              className="btn btn-secondary btn-sm"
                            >
                              Go to Cart
                            </button>
                          </div>
                        )}
                      </>
                    )}
                  </div>
                </div>
              </article>
            );
            })}
          </div>
          <div style={{ marginTop: "1rem" }}>
            {pageMeta && <Pagination meta={pageMeta} onPageChange={(next) => setPage(next)} />}
          </div>
        </>
      )}
    </section>
  );
}

export function CartPage() {
  const dispatch = useAppDispatch();
  const cartItems = useAppSelector((state) => state.cart.items);
  const cartLoading = useAppSelector((state) => state.cart.loading);
  const [productMap, setProductMap] = useState<Record<string, Product>>({});
  const [checkingOut, setCheckingOut] = useState(false);
  const [busyProductId, setBusyProductId] = useState<string | null>(null);

  useEffect(() => {
    void dispatch(fetchCart());
  }, [dispatch]);

  useEffect(() => {
    void api.get("/api/products?page=1&limit=1000").then((response) => {
      const list = (response.data as PaginatedResponse<Product>).data;
      const map: Record<string, Product> = {};
      for (const product of list) {
        map[product._id] = product;
      }
      setProductMap(map);
    });
  }, []);

  const changeLineQuantity = async (productId: string, nextQty: number): Promise<void> => {
    const product = productMap[productId];
    const max = product?.stockQty ?? nextQty;
    if (nextQty > max) {
      dispatch(
        showToast({
          type: "warning",
          message: product ? `Only ${product.stockQty} units available.` : "Stock limit reached.",
        })
      );
      return;
    }
    setBusyProductId(productId);
    try {
      if (nextQty <= 0) {
        await dispatch(updateCartQuantity({ productId, quantity: 0 })).unwrap();
      } else {
        await dispatch(updateCartQuantity({ productId, quantity: nextQty })).unwrap();
      }
    } catch {
      dispatch(showToast({ type: "error", message: "Could not update quantity." }));
    } finally {
      setBusyProductId(null);
    }
  };

  const removeLine = async (productId: string): Promise<void> => {
    setBusyProductId(productId);
    try {
      await dispatch(removeFromCart(productId)).unwrap();
    } catch {
      dispatch(showToast({ type: "error", message: "Failed to remove item." }));
    } finally {
      setBusyProductId(null);
    }
  };

  const checkout = async (): Promise<void> => {
    setCheckingOut(true);
    try {
      await api.post("/api/orders/checkout");
      await dispatch(fetchCart()).unwrap();
      dispatch(showToast({ type: "success", message: "Purchase completed successfully." }));
    } catch {
      dispatch(showToast({ type: "error", message: "Checkout failed. Please try again." }));
    } finally {
      setCheckingOut(false);
    }
  };

  const total = cartItems.reduce((sum, item) => sum + item.quantity * item.unitPriceSnapshot, 0);
  const totalUnits = cartItems.reduce((sum, item) => sum + item.quantity, 0);

  if (cartLoading && cartItems.length === 0) {
    return <div className="loading">Loading cart...</div>;
  }

  return (
    <section>
      <div className="page-header">
        <h1 className="page-title">Shopping Cart</h1>
        <p className="page-subtitle">
          {totalUnits} {totalUnits === 1 ? "item" : "items"} in your cart
        </p>
      </div>
      {cartItems.length === 0 ? (
        <div className="card">
          <div className="empty-state">
            <div className="empty-state-icon">🛒</div>
            <p>Your cart is empty</p>
          </div>
        </div>
      ) : (
        <div className="card">
          <div className="card-body">
            {cartItems.map((item) => {
              const productId = String(item.productId);
              const product = productMap[productId];
              const maxQty = product ? Math.max(product.stockQty, item.quantity) : item.quantity;
              const lineTotal = item.quantity * item.unitPriceSnapshot;
              const busy = busyProductId === productId;
              return (
                <div
                  key={productId}
                  style={{
                    display: "flex",
                    flexWrap: "wrap",
                    justifyContent: "space-between",
                    alignItems: "center",
                    gap: "1rem",
                    padding: "1rem",
                    borderBottom: "1px solid var(--border)",
                  }}
                >
                  <div style={{ flex: "1 1 200px" }}>
                    <p style={{ fontWeight: 600, marginBottom: "0.25rem" }}>
                      {product?.name ?? `Product ${productId.slice(-6)}`}
                    </p>
                    <p style={{ fontSize: "0.875rem", color: "var(--text-secondary)" }}>
                      ${item.unitPriceSnapshot.toFixed(2)} each
                    </p>
                  </div>
                  <div style={{ display: "flex", alignItems: "center", gap: "1rem", flexWrap: "wrap" }}>
                    <QuantityStepper
                      quantity={item.quantity}
                      max={maxQty}
                      disabled={busy}
                      onChange={(next) => void changeLineQuantity(productId, next)}
                    />
                    <span style={{ fontWeight: 700, fontSize: "1.125rem", minWidth: "5rem", textAlign: "right" }}>
                      ${lineTotal.toFixed(2)}
                    </span>
                    <button
                      type="button"
                      onClick={() => void removeLine(productId)}
                      className="btn btn-danger btn-sm"
                      disabled={busy}
                    >
                      Remove
                    </button>
                  </div>
                </div>
              );
            })}
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                padding: "1.5rem 1rem",
                fontSize: "1.25rem",
                fontWeight: 700,
              }}
            >
              <span>Total:</span>
              <span className="price">${total.toFixed(2)}</span>
            </div>
            <button
              type="button"
              onClick={() => void checkout()}
              className="btn btn-primary"
              disabled={checkingOut}
              style={{ height: "50px", width: "100%",alignSelf: "center" }}
            >
              {checkingOut ? "Processing..." : "Proceed to Checkout"}
            </button>
          </div>
        </div>
      )}
    </section>
  );
}

export function OrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [pageMeta, setPageMeta] = useState<PaginationMeta | null>(null);
  const [page, setPage] = useState(1);

  useEffect(() => {
    setLoading(true);
    void api
      .get(`/api/orders/my?page=${page}&limit=10`)
      .then((response) => {
        const payload = response.data as PaginatedResponse<Order>;
        setOrders(payload.data);
        setPageMeta(payload.pagination);
      })
      .finally(() => setLoading(false));
  }, [page]);

  if (loading) {
    return <div className="loading">Loading orders...</div>;
  }

  return (
    <section>
      <div className="page-header">
        <h1 className="page-title">Order History</h1>
        <p className="page-subtitle">View your past purchases</p>
      </div>
      {orders.length === 0 ? (
        <div className="card">
          <div className="empty-state">
            <div className="empty-state-icon">📋</div>
            <p>No orders yet</p>
          </div>
        </div>
      ) : (
        <>
          <div style={{ marginBottom: "1rem" }}>
            {pageMeta && <Pagination meta={pageMeta} onPageChange={(next) => setPage(next)} />}
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
            {orders.map((order) => (
              <div key={order._id} className="card">
              <div className="card-header">
                <div>
                  <p style={{ fontWeight: 600, marginBottom: "0.25rem" }}>
                    Order #{order._id.slice(-8).toUpperCase()}
                  </p>
                  <p style={{ fontSize: "0.875rem", color: "var(--text-secondary)" }}>
                    {new Date(order.createdAt).toLocaleDateString("en-US", {
                      year: "numeric",
                      month: "long",
                      day: "numeric",
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </p>
                </div>
                <div>
                  <span className="badge badge-success">Completed</span>
                </div>
              </div>
              <div className="card-body">
                {order.items.map((item, index) => (
                  <div
                    key={`${order._id}_${index}`}
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      padding: "0.75rem 0",
                      borderBottom: index < order.items.length - 1 ? "1px solid var(--border)" : "none",
                    }}
                  >
                    <div>
                      <p style={{ fontWeight: 500 }}>{item.productName}</p>
                      <p style={{ fontSize: "0.875rem", color: "var(--text-secondary)" }}>
                        Qty: {item.quantity} × ${item.unitPrice}
                      </p>
                    </div>
                    <span style={{ fontWeight: 600 }}>${(item.quantity * item.unitPrice).toFixed(2)}</span>
                  </div>
                ))}
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    paddingTop: "1rem",
                    fontSize: "1.125rem",
                    fontWeight: 700,
                  }}
                >
                  <span>Total:</span>
                  <span className="price">${order.totalAmount.toFixed(2)}</span>
                </div>
              </div>
              </div>
            ))}
          </div>
          <div style={{ marginTop: "1rem" }}>
            {pageMeta && <Pagination meta={pageMeta} onPageChange={(next) => setPage(next)} />}
          </div>
        </>
      )}
    </section>
  );
}
