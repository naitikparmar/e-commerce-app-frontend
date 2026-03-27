import { useCallback, useEffect, useState } from "react";
import { api } from "../services/api";
import { Pagination } from "../components/Pagination";
import type { PaginatedResponse, PaginationMeta, Product } from "../types";

export function AdminProductsPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [pageMeta, setPageMeta] = useState<PaginationMeta | null>(null);
  const [page, setPage] = useState(1);

  const loadProducts = useCallback(async (): Promise<void> => {
    setLoading(true);
    const response = await api.get(`/api/admin/products?page=${page}&limit=10`);
    const payload = response.data as PaginatedResponse<Product>;
    setProducts(payload.data);
    setPageMeta(payload.pagination);
    setLoading(false);
  }, [page]);

  useEffect(() => {
    void loadProducts();
  }, [loadProducts]);

  if (loading) {
    return <div className="loading">Loading products...</div>;
  }

  return (
    <section>
      <div className="page-header">
        <h1 className="page-title">All Products</h1>
        <p className="page-subtitle">Review the full product catalog</p>
      </div>

      <div className="card">
        <div className="card-header">
          <h3 className="card-title">Products</h3>
          <span style={{ fontSize: "0.875rem", color: "var(--text-secondary)" }}>
            Showing {products.length} product{products.length === 1 ? "" : "s"}
          </span>
        </div>

        <div className="card-body" style={{ padding: products.length === 0 ? "2rem" : undefined }}>
          {products.length === 0 ? (
            <div className="empty-state" style={{ padding: "2rem 1rem" }}>
              <div className="empty-state-icon" style={{ fontSize: "2.5rem", opacity: 0.45 }}>
                📦
              </div>
              <p style={{ fontWeight: 500, color: "var(--text-primary)", marginBottom: "0.25rem" }}>
                No products found
              </p>
            </div>
          ) : (
            <table>
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Category</th>
                  <th>Price</th>
                  <th>Stock</th>
                </tr>
              </thead>
              <tbody>
                {products.map((p) => (
                  <tr key={p._id}>
                    <td style={{ fontWeight: 600 }}>{p.name}</td>
                    <td>{p.category}</td>
                    <td>${p.price}</td>
                    <td>{p.stockQty}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        {pageMeta && products.length > 0 && (
          <div style={{ padding: "0.75rem 1.5rem 1.25rem" }}>
            <Pagination meta={pageMeta} onPageChange={(next) => setPage(next)} />
          </div>
        )}
      </div>
    </section>
  );
}

