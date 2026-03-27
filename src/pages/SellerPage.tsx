import { useCallback, useEffect, useState } from "react";
import { ProductImage } from "../components/ProductImage";
import { Pagination } from "../components/Pagination";
import { api } from "../services/api";
import { useAppDispatch } from "../store";
import { showModal, showToast } from "../store/slices/uiSlice";
import type { PaginatedResponse, PaginationMeta, Product } from "../types";

const blankProduct = {
  name: "",
  description: "",
  price: 0,
  stockQty: 0,
  category: "",
  imageUrl: "",
};

export function SellerProductsPage() {
  const dispatch = useAppDispatch();
  const [products, setProducts] = useState<Product[]>([]);
  const [form, setForm] = useState(blankProduct);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [pageMeta, setPageMeta] = useState<PaginationMeta | null>(null);
  const [page, setPage] = useState(1);

  const loadProducts = useCallback(async (): Promise<void> => {
    setLoading(true);
    try {
      const response = await api.get(`/api/seller/products?page=${page}&limit=12`);
      const payload = response.data as PaginatedResponse<Product>;
      setProducts(payload.data);
      setPageMeta(payload.pagination);
    } finally {
      setLoading(false);
    }
  }, [page]);

  useEffect(() => {
    void loadProducts();
  }, [loadProducts]);

  const saveProduct = async (): Promise<void> => {
    setSaving(true);
    try {
      if (editingId) {
        await api.put(`/api/seller/products/${editingId}`, form);
      } else {
        await api.post("/api/seller/products", form);
      }
      setForm(blankProduct);
      setEditingId(null);
      setShowForm(false);
      await loadProducts();
    } catch {
      dispatch(showToast({ type: "error", message: "Failed to save product." }));
      return;
    } finally {
      setSaving(false);
    }
    dispatch(showToast({ type: "success", message: editingId ? "Product updated." : "Product created." }));
  };

  const editProduct = (product: Product): void => {
    setEditingId(product._id);
    setForm({
      name: product.name,
      description: product.description,
      price: product.price,
      stockQty: product.stockQty,
      category: product.category,
      imageUrl: product.imageUrl,
    });
    setShowForm(true);
  };

  const cancelEdit = (): void => {
    setForm(blankProduct);
    setEditingId(null);
    setShowForm(false);
  };

  const deleteProduct = async (id: string): Promise<void> => {
    dispatch(
      showModal({
        type: "danger",
        title: "Delete product",
        message: "Are you sure you want to delete this product?",
        confirmText: "Delete",
        cancelText: "Cancel",
        onConfirm: () => {
          void api
            .delete(`/api/seller/products/${id}`)
            .then(() => loadProducts())
            .then(() => dispatch(showToast({ type: "success", message: "Product deleted." })))
            .catch(() => dispatch(showToast({ type: "error", message: "Failed to delete product." })));
        },
      })
    );
  };

  if (loading) {
    return <div className="loading">Loading products...</div>;
  }

  return (
    <section>
      <div className="page-header" style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <div>
          <h1 className="page-title">My Products</h1>
          <p className="page-subtitle">Manage your product inventory</p>
        </div>
        {!showForm && (
          <button type="button" onClick={() => setShowForm(true)} className="btn btn-primary">
            + Add New Product
          </button>
        )}
      </div>

      {showForm && (
        <div className="card" style={{ marginBottom: "2rem" }}>
          <div className="card-header">
            <h3 className="card-title">{editingId ? "Edit Product" : "Add New Product"}</h3>
            <button type="button" onClick={cancelEdit} className="btn btn-secondary btn-sm">
              Cancel
            </button>
          </div>
          <div className="card-body">
            <div className="form-group">
              <label className="form-label">Product Name</label>
              <input
                value={form.name}
                placeholder="Enter product name"
                onChange={(event) => setForm({ ...form, name: event.target.value })}
                required
              />
            </div>
            <div className="form-group">
              <label className="form-label">Description</label>
              <textarea
                value={form.description}
                placeholder="Describe your product"
                onChange={(event) => setForm({ ...form, description: event.target.value })}
                rows={3}
                required
              />
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1rem" }}>
              <div className="form-group">
                <label className="form-label">Category</label>
                <input
                  value={form.category}
                  placeholder="e.g., Electronics"
                  onChange={(event) => setForm({ ...form, category: event.target.value })}
                  required
                />
              </div>
              <div className="form-group">
                <label className="form-label">Price ($)</label>
                <input
                  type="number"
                  value={form.price}
                  placeholder="0.00"
                  onChange={(event) => setForm({ ...form, price: Number(event.target.value) })}
                  min="0"
                  step="0.01"
                  required
                />
              </div>
            </div>
            <div className="form-group">
              <label className="form-label">Stock Quantity</label>
              <input
                type="number"
                value={form.stockQty}
                placeholder="0"
                onChange={(event) => setForm({ ...form, stockQty: Number(event.target.value) })}
                min="0"
                required
              />
            </div>
            <div className="form-group">
              <label className="form-label">Image URL</label>
              <input
                value={form.imageUrl}
                placeholder="https://example.com/image.jpg"
                onChange={(event) => setForm({ ...form, imageUrl: event.target.value })}
                required
              />
            </div>
            <button type="button" onClick={() => void saveProduct()} className="btn btn-primary" disabled={saving}>
              {saving ? "Saving..." : editingId ? "Update Product" : "Add Product"}
            </button>
          </div>
        </div>
      )}

      {products.length === 0 ? (
        <div className="card">
          <div className="empty-state">
            <div className="empty-state-icon">📦</div>
            <p>No products yet. Add your first product to get started!</p>
          </div>
        </div>
      ) : (
        <>
          <div style={{ marginBottom: "1rem" }}>
            {pageMeta && <Pagination meta={pageMeta} onPageChange={(next) => setPage(next)} />}
          </div>
          <div className="grid">
            {products.map((product) => (
              <article key={product._id} className="card product-card">
              <div className="product-image-wrap">
                <ProductImage src={product.imageUrl} alt={product.name} />
              </div>
              <div className="card-body">
                <h3 className="product-title">{product.name}</h3>
                <p className="product-description">{product.description}</p>
                <div style={{ display: "flex", gap: "0.5rem", marginBottom: "0.5rem" }}>
                  <span className="badge badge-primary">{product.category}</span>
                  <span className={`stock-badge ${product.stockQty > 10 ? "in-stock" : "low-stock"}`}>
                    {product.stockQty} in stock
                  </span>
                </div>
                <div className="product-footer">
                  <span className="price">${product.price}</span>
                </div>
                <div style={{ display: "flex", gap: "0.5rem", marginTop: "1rem" }}>
                  <button type="button" onClick={() => editProduct(product)} className="btn btn-secondary btn-sm" style={{ flex: 1 }}>
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => void deleteProduct(product._id)}
                    className="btn btn-danger btn-sm"
                    style={{ flex: 1 }}
                  >
                    Delete
                  </button>
                </div>
              </div>
              </article>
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
