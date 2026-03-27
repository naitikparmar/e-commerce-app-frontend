import { useCallback, useEffect, useState } from "react";
import { api } from "../services/api";
import { Pagination } from "../components/Pagination";
import type { PaginatedResponse, PaginationMeta } from "../types";

interface CustomerUser {
  _id: string;
  name: string;
  email: string;
  role: "customer";
  createdAt?: string;
}

export function AdminCustomersPage() {
  const [customers, setCustomers] = useState<CustomerUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [pageMeta, setPageMeta] = useState<PaginationMeta | null>(null);
  const [page, setPage] = useState(1);

  const loadCustomers = useCallback(async (): Promise<void> => {
    setLoading(true);
    const response = await api.get(`/api/admin/users?role=customer&page=${page}&limit=10`);
    const payload = response.data as PaginatedResponse<CustomerUser>;
    setCustomers(payload.data);
    setPageMeta(payload.pagination);
    setLoading(false);
  }, [page]);

  useEffect(() => {
    void loadCustomers();
  }, [loadCustomers]);

  if (loading) {
    return <div className="loading">Loading customers...</div>;
  }

  return (
    <section>
      <div className="page-header">
        <h1 className="page-title">View Customers</h1>
        <p className="page-subtitle">Browse registered customer accounts</p>
      </div>

      <div className="card">
        <div className="card-header">
          <h3 className="card-title">Customer List</h3>
          <span style={{ fontSize: "0.875rem", color: "var(--text-secondary)" }}>
            Showing {customers.length} customer{customers.length === 1 ? "" : "s"}
          </span>
        </div>

        <div className="card-body" style={{ padding: customers.length === 0 ? "2rem" : undefined }}>
          {customers.length === 0 ? (
            <div className="empty-state" style={{ padding: "2rem 1rem" }}>
              <div className="empty-state-icon" style={{ fontSize: "2.5rem", opacity: 0.45 }}>
                👥
              </div>
              <p style={{ fontWeight: 500, color: "var(--text-primary)", marginBottom: "0.25rem" }}>
                No customers found
              </p>
              <p style={{ fontSize: "0.875rem", color: "var(--text-secondary)" }}>
                Customers will appear here after they register.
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
                {customers.map((customer) => (
                  <tr key={customer._id}>
                    <td>{customer.name}</td>
                    <td>{customer.email}</td>
                    <td>{customer.createdAt ? new Date(customer.createdAt).toLocaleDateString() : "-"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        {pageMeta && customers.length > 0 && (
          <div style={{ padding: "0.75rem 1.5rem 1.25rem" }}>
            <Pagination meta={pageMeta} onPageChange={(next) => setPage(next)} />
          </div>
        )}
      </div>
    </section>
  );
}

