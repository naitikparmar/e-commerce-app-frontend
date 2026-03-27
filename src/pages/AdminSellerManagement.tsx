import { useCallback, useEffect, useState } from "react";
import { api } from "../services/api";
import { Pagination } from "../components/Pagination";
import { useAppDispatch } from "../store";
import { showToast } from "../store/slices/uiSlice";
import type { PaginatedResponse, PaginationMeta } from "../types";

interface SellerUser {
  _id: string;
  name: string;
  email: string;
  role: "seller";
  createdAt?: string;
}

const emptyForm = { name: "", email: "", password: "" };

export function AdminSellerManagementPage() {
  const dispatch = useAppDispatch();
  const [sellers, setSellers] = useState<SellerUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [submitting, setSubmitting] = useState(false);
  const [pageMeta, setPageMeta] = useState<PaginationMeta | null>(null);
  const [page, setPage] = useState(1);

  const loadSellers = useCallback(async (): Promise<void> => {
    setLoading(true);
    const response = await api.get(`/api/admin/users?role=seller&page=${page}&limit=10`);
    const payload = response.data as PaginatedResponse<SellerUser>;
    setSellers(payload.data);
    setPageMeta(payload.pagination);
    setLoading(false);
  }, [page]);

  useEffect(() => {
    void loadSellers();
  }, [loadSellers]);

  const closeModal = (): void => {
    setCreateModalOpen(false);
    setForm(emptyForm);
  };

  const createSeller = async (): Promise<void> => {
    if (!form.name.trim() || !form.email.trim() || !form.password) {
      dispatch(showToast({ type: "warning", message: "Please fill in name, email, and password." }));
      return;
    }
    setSubmitting(true);
    try {
      await api.post("/api/admin/sellers", form);
      dispatch(showToast({ type: "success", message: "Seller account created." }));
      closeModal();
      await loadSellers();
    } catch {
      dispatch(showToast({ type: "error", message: "Failed to create seller." }));
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return <div className="loading">Loading sellers...</div>;
  }

  return (
    <section>
      <div className="page-header-with-actions">
        <div className="page-header-text">
          <h1 className="page-title">Manage Sellers</h1>
          <p className="page-subtitle">Create seller profiles from the admin panel</p>
        </div>
        <div className="page-header-actions">
          <button
            type="button"
            className="btn btn-primary btn-create-primary"
            onClick={() => setCreateModalOpen(true)}
          >
            + Create Seller
          </button>
        </div>
      </div>

      <div className="card">
        <div className="card-header">
          <h3 className="card-title">Seller List</h3>
          <span style={{ fontSize: "0.875rem", color: "var(--text-secondary)" }}>
            Showing {sellers.length} seller{sellers.length === 1 ? "" : "s"}
          </span>
        </div>
        <div className="card-body" style={{ padding: sellers.length === 0 ? "2rem" : undefined }}>
          {sellers.length === 0 ? (
            <div className="empty-state" style={{ padding: "2rem 1rem" }}>
              <div className="empty-state-icon" style={{ fontSize: "2.5rem", opacity: 0.45 }}>
                🏪
              </div>
              <p style={{ fontWeight: 500, color: "var(--text-primary)", marginBottom: "0.25rem" }}>
                No sellers yet
              </p>
              <p style={{ fontSize: "0.875rem", color: "var(--text-secondary)", maxWidth: "360px", margin: "0 auto" }}>
                Use <strong>+ Create Seller</strong> above to add a seller account.
              </p>
            </div>
          ) : (
            <table>
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Created</th>
                </tr>
              </thead>
              <tbody>
                {sellers.map((seller) => (
                  <tr key={seller._id}>
                    <td>{seller.name}</td>
                    <td>{seller.email}</td>
                    <td>{seller.createdAt ? new Date(seller.createdAt).toLocaleDateString() : "-"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
        {pageMeta && sellers.length > 0 && (
          <div style={{ padding: "0.75rem 1.5rem 1.25rem" }}>
            <Pagination meta={pageMeta} onPageChange={(next) => setPage(next)} />
          </div>
        )}
      </div>

      {createModalOpen && (
        <div
          className="modal-overlay"
          role="presentation"
          onClick={(event) => {
            if (event.target === event.currentTarget) closeModal();
          }}
        >
          <div className="modal" role="dialog" aria-labelledby="create-seller-title" onClick={(e) => e.stopPropagation()}>
            <h3 id="create-seller-title">Create Seller</h3>
            <p style={{ fontSize: "0.875rem", color: "var(--text-secondary)", marginBottom: "1rem" }}>
              Add a new seller account. They can sign in with this email and password.
            </p>
            <div className="form-group">
              <label className="form-label" htmlFor="seller-name">
                Name
              </label>
              <input
                id="seller-name"
                placeholder="Full name"
                value={form.name}
                autoComplete="name"
                onChange={(event) => setForm((previous) => ({ ...previous, name: event.target.value }))}
              />
            </div>
            <div className="form-group">
              <label className="form-label" htmlFor="seller-email">
                Email
              </label>
              <input
                id="seller-email"
                placeholder="seller@example.com"
                type="email"
                value={form.email}
                autoComplete="email"
                onChange={(event) => setForm((previous) => ({ ...previous, email: event.target.value }))}
              />
            </div>
            <div className="form-group">
              <label className="form-label" htmlFor="seller-password">
                Password
              </label>
              <input
                id="seller-password"
                placeholder="Minimum 6 characters"
                type="password"
                value={form.password}
                autoComplete="new-password"
                minLength={6}
                onChange={(event) => setForm((previous) => ({ ...previous, password: event.target.value }))}
              />
            </div>
            <div className="modal-actions">
              <button type="button" className="btn btn-secondary" onClick={closeModal} disabled={submitting}>
                Cancel
              </button>
              <button type="button" className="btn btn-primary" onClick={() => void createSeller()} disabled={submitting}>
                {submitting ? "Creating…" : "Create Seller"}
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
