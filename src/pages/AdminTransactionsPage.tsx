import { useCallback, useEffect, useState } from "react";
import { api } from "../services/api";
import { Pagination } from "../components/Pagination";
import type { PaginatedResponse, PaginationMeta } from "../types";

interface Transaction {
  _id: string;
  totalAmount: number;
  createdAt: string;
  status: string;
}

export function AdminTransactionsPage() {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);
  const [pageMeta, setPageMeta] = useState<PaginationMeta | null>(null);
  const [page, setPage] = useState(1);

  const loadTransactions = useCallback(async (): Promise<void> => {
    setLoading(true);
    const response = await api.get(`/api/admin/transactions?page=${page}&limit=10`);
    const payload = response.data as PaginatedResponse<Transaction>;
    setTransactions(payload.data);
    setPageMeta(payload.pagination);
    setLoading(false);
  }, [page]);

  useEffect(() => {
    void loadTransactions();
  }, [loadTransactions]);

  if (loading) {
    return <div className="loading">Loading transactions...</div>;
  }

  return (
    <section>
      <div className="page-header">
        <h1 className="page-title">Transactions</h1>
        <p className="page-subtitle">View order transactions across the platform</p>
      </div>

      <div className="card">
        <div className="card-header">
          <h3 className="card-title">Transaction List</h3>
          <span style={{ fontSize: "0.875rem", color: "var(--text-secondary)" }}>
            Showing {transactions.length} transaction{transactions.length === 1 ? "" : "s"}
          </span>
        </div>

        <div className="card-body" style={{ padding: transactions.length === 0 ? "2rem" : undefined }}>
          {transactions.length === 0 ? (
            <div className="empty-state" style={{ padding: "2rem 1rem" }}>
              <div className="empty-state-icon" style={{ fontSize: "2.5rem", opacity: 0.45 }}>
                💳
              </div>
              <p style={{ fontWeight: 500, color: "var(--text-primary)", marginBottom: "0.25rem" }}>
                No transactions found
              </p>
            </div>
          ) : (
            <table>
              <thead>
                <tr>
                  <th>Transaction ID</th>
                  <th>Status</th>
                  <th>Total</th>
                  <th>Date</th>
                </tr>
              </thead>
              <tbody>
                {transactions.map((t) => (
                  <tr key={t._id}>
                    <td style={{ fontFamily: "monospace" }}>{t._id.slice(-10).toUpperCase()}</td>
                    <td>{t.status}</td>
                    <td style={{ fontWeight: 700, color: "var(--primary)" }}>${t.totalAmount.toFixed(2)}</td>
                    <td>{new Date(t.createdAt).toLocaleString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        {pageMeta && transactions.length > 0 && (
          <div style={{ padding: "0.75rem 1.5rem 1.25rem" }}>
            <Pagination meta={pageMeta} onPageChange={(next) => setPage(next)} />
          </div>
        )}
      </div>
    </section>
  );
}

