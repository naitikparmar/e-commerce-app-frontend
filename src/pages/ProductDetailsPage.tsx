import { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { api } from "../services/api";
import { ProductImage } from "../components/ProductImage";
import { QuantityStepper } from "../components/QuantityStepper";
import { useAppDispatch, useAppSelector } from "../store";
import {
  addToCart as addToCartThunk,
  fetchCart,
  updateCartQuantity,
} from "../store/slices/cartSlice";
import type { ProductDetails } from "../types";
import { showToast } from "../store/slices/uiSlice";

function quantityInCart(items: Array<{ productId: string; quantity: number }>, productId: string): number {
  const item = items.find((row) => String(row.productId) === String(productId));
  return item?.quantity ?? 0;
}

export function ProductDetailsPage() {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const { productId } = useParams<{ productId: string }>();
  const user = useAppSelector((state) => state.auth.user);
  const cartItems = useAppSelector((state) => state.cart.items);

  const [product, setProduct] = useState<ProductDetails | null>(null);
  const [loading, setLoading] = useState(true);
  const [busyProductId, setBusyProductId] = useState<string | null>(null);

  const sellerName = useMemo((): string => {
    if (!product) return "";
    if (typeof product.sellerId === "string") return product.sellerId;
    return product.sellerId.name;
  }, [product]);

  useEffect(() => {
    if (!productId) {
      setLoading(false);
      return;
    }

    setLoading(true);
    void api
      .get(`/api/products/${productId}`)
      .then((response) => {
        setProduct(response.data as ProductDetails);
      })
      .catch(() => {
        dispatch(showToast({ type: "error", message: "Failed to load product details." }));
      })
      .finally(() => setLoading(false));
  }, [dispatch, productId]);

  useEffect(() => {
    if (user?.role === "customer") {
      void dispatch(fetchCart());
    }
  }, [dispatch, user?.role]);

  const inCart = product ? quantityInCart(cartItems, product._id) : 0;

  const addToCartOne = async (): Promise<void> => {
    if (!user || user.role !== "customer") {
      dispatch(showToast({ type: "warning", message: "Please login as a customer." }));
      return;
    }
    if (!product) return;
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

  const setProductQuantity = async (nextQty: number): Promise<void> => {
    if (!user || user.role !== "customer") {
      dispatch(showToast({ type: "warning", message: "Please login as a customer." }));
      return;
    }
    if (!product) return;
    if (nextQty < 0) return;
    if (nextQty > product.stockQty) {
      dispatch(showToast({ type: "warning", message: `Only ${product.stockQty} units available.` }));
      return;
    }

    setBusyProductId(product._id);
    try {
      await dispatch(updateCartQuantity({ productId: product._id, quantity: nextQty })).unwrap();
    } catch {
      dispatch(showToast({ type: "error", message: "Could not update cart quantity." }));
    } finally {
      setBusyProductId(null);
    }
  };

  const back = (): void => {
    navigate(-1);
  };

  return (
    <section>
      <div className="page-header page-header-with-actions">
        <div className="page-header-text">
          <h1 className="page-title">Product Details</h1>
          <p className="page-subtitle">
            {user?.role === "customer" ? "Explore before you add to cart." : "View product information."}
          </p>
        </div>
        <div className="page-header-actions">
          <button type="button" className="btn btn-secondary btn-sm" onClick={back}>
            Back
          </button>
        </div>
      </div>

      {loading ? (
        <div className="loading">Loading product...</div>
      ) : product ? (
        <div className="card">
          <div className="card-body">
            <div className="product-detail-content">
              <div className="product-detail-image">
                <div className="product-image-wrap" style={{ marginBottom: "0.75rem" }}>
                  <ProductImage src={product.imageUrl} alt={product.name} />
                </div>
                <div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap" }}>
                  <span className="badge badge-primary">{product.category}</span>
                  <span className={`stock-badge ${product.stockQty > 10 ? "in-stock" : "low-stock"}`}>
                    {product.stockQty > 0 ? `${product.stockQty} in stock` : "Out of stock"}
                  </span>
                </div>
              </div>

              <div className="product-detail-info">
                <h4 className="product-detail-title">{product.name}</h4>
                <p className="product-detail-description">{product.description}</p>

                <div className="product-detail-price-box">
                  <span className="product-detail-price">${product.price}</span>
                  <span className="product-detail-stock-label">
                    Stock: <strong>{product.stockQty}</strong>
                  </span>
                </div>

                <div className="product-detail-seller">
                  <p className="product-detail-seller-row">
                    <strong>Seller:</strong> {sellerName || "—"}
                  </p>
                  {typeof product.sellerId !== "string" && (
                    <p className="product-detail-seller-row">
                      <strong>Seller Email:</strong> {product.sellerId.email}
                    </p>
                  )}
                </div>

                <div className="product-detail-actions">
                  {user?.role === "customer" && (
                    <>
                      {inCart === 0 ? (
                        <button
                          type="button"
                          onClick={() => void addToCartOne()}
                          className="btn btn-primary"
                          disabled={product.stockQty === 0 || busyProductId === product._id}
                        >
                          {busyProductId === product._id ? "Adding..." : "Add to Cart"}
                        </button>
                      ) : (
                        <div className="product-detail-actions-row">
                          <QuantityStepper
                            quantity={inCart}
                            max={product.stockQty}
                            disabled={busyProductId === product._id}
                            compact
                            onChange={(next) => void setProductQuantity(next)}
                          />
                          <button
                            type="button"
                            onClick={() => navigate("/customer/cart")}
                            className="btn btn-secondary"
                          >
                            Go to Cart
                          </button>
                        </div>
                      )}
                    </>
                  )}
                  {user?.role !== "customer" && (
                    <p className="product-detail-hint">Login as a customer to add this product to your cart.</p>
                  )}
                </div>

                <div className="product-detail-timestamps">
                  <p className="product-detail-seller-row">
                    <strong>Created:</strong> {new Date(product.createdAt).toLocaleString()}
                  </p>
                  <p className="product-detail-seller-row">
                    <strong>Updated:</strong> {new Date(product.updatedAt).toLocaleString()}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="card">
          <div className="empty-state">
            <div className="empty-state-icon">📄</div>
            <p>Product not found.</p>
          </div>
        </div>
      )}
    </section>
  );
}

