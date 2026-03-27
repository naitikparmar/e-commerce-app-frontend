import { useEffect, useState } from "react";
import { Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { api } from "../services/api";
import type { PaginatedResponse, PaginationMeta } from "../types";

type Filter = "today" | "thisMonth" | "lastMonth" | "thisYear";

interface DashboardData {
  stats: { totalSales: number; totalCustomers: number; totalProducts: number };
  salesGraph: Array<{ _id: string; revenue: number }>;
  topSalesProducts: Array<{ _id: string; productName: string; unitPrice: number; soldQuantity: number }>;
}

export function AdminDashboardPage() {
  const [filter, setFilter] = useState<Filter>("thisMonth");
  const [data, setData] = useState<DashboardData | null>(null);
  const [usersMeta, setUsersMeta] = useState<PaginationMeta | null>(null);
  const [productsMeta, setProductsMeta] = useState<PaginationMeta | null>(null);
  const [transactionsMeta, setTransactionsMeta] = useState<PaginationMeta | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    void api
      .get(`/api/admin/dashboard?filter=${filter}`)
      .then((response) => setData(response.data as DashboardData))
      .finally(() => setLoading(false));
  }, [filter]);

  useEffect(() => {
    void api.get(`/api/admin/users?page=1&limit=1`).then((response) => {
      const payload = response.data as PaginatedResponse<unknown>;
      setUsersMeta(payload.pagination);
    });
  }, []);

  useEffect(() => {
    void api.get(`/api/admin/products?page=1&limit=1`).then((response) => {
      const payload = response.data as PaginatedResponse<unknown>;
      setProductsMeta(payload.pagination);
    });
  }, []);

  useEffect(() => {
    void api.get(`/api/admin/transactions?page=1&limit=1`).then((response) => {
      const payload = response.data as PaginatedResponse<unknown>;
      setTransactionsMeta(payload.pagination);
    });
  }, []);

  const filterLabels: Record<Filter, string> = {
    today: "Today",
    thisMonth: "This Month",
    lastMonth: "Last Month",
    thisYear: "This Year",
  };

  if (loading) {
    return <div className="loading">Loading dashboard...</div>;
  }

  return (
    <section>
      <div className="page-header" style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <div>
          <h1 className="page-title">Analytics Dashboard</h1>
          <p className="page-subtitle">Monitor your platform performance</p>
        </div>
        <div className="form-group" style={{ marginBottom: 0 }}>
          <select
            value={filter}
            onChange={(event) => setFilter(event.target.value as Filter)}
            style={{ padding: "0.5rem 1rem", fontSize: "0.875rem" }}
          >
            <option value="today">📅 Today</option>
            <option value="thisMonth">📅 This Month</option>
            <option value="lastMonth">📅 Last Month</option>
            <option value="thisYear">📅 This Year</option>
          </select>
        </div>
      </div>

      {data && (
        <>
          <div className="grid three" style={{ marginBottom: "2rem" }}>
            <div className="card stat-card">
              <div className="stat-value">${data.stats.totalSales.toFixed(2)}</div>
              <div className="stat-label">Total Revenue</div>
            </div>
            <div className="card stat-card">
              <div className="stat-value">{data.stats.totalCustomers}</div>
              <div className="stat-label">Total Customers</div>
            </div>
            <div className="card stat-card">
              <div className="stat-value">{data.stats.totalProducts}</div>
              <div className="stat-label">Products Listed</div>
            </div>
          </div>

          <div className="grid three" style={{ marginBottom: "2rem" }}>
            <div className="card stat-card">
              <div className="stat-value">{usersMeta?.total ?? "—"}</div>
              <div className="stat-label">Total Users</div>
            </div>
            <div className="card stat-card">
              <div className="stat-value">{productsMeta?.total ?? "—"}</div>
              <div className="stat-label">All Products</div>
            </div>
            <div className="card stat-card">
              <div className="stat-value">{transactionsMeta?.total ?? "—"}</div>
              <div className="stat-label">Total Transactions</div>
            </div>
          </div>

          <div className="card" style={{ marginBottom: "2rem" }}>
            <div className="card-header">
              <h3 className="card-title">Revenue Trend - {filterLabels[filter]}</h3>
            </div>
            <div style={{ height: "300px", padding: "1rem" }}>
              {data.salesGraph.length === 0 ? (
                <div className="empty-state">
                  <p>No sales data for this period</p>
                </div>
              ) : (
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={data.salesGraph.map((point) => ({ date: point._id, revenue: point.revenue }))}>
                    <XAxis dataKey="date" stroke="var(--text-secondary)" style={{ fontSize: "0.75rem" }} />
                    <YAxis stroke="var(--text-secondary)" style={{ fontSize: "0.75rem" }} />
                    <Tooltip
                      contentStyle={{
                        background: "var(--bg-primary)",
                        border: "1px solid var(--border)",
                        borderRadius: "var(--radius)",
                      }}
                    />
                    <Line
                      type="monotone"
                      dataKey="revenue"
                      stroke="var(--primary)"
                      strokeWidth={2}
                      dot={{ fill: "var(--primary)", r: 4 }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              )}
            </div>
          </div>

          <div className="card" style={{ marginBottom: "2rem" }}>
            <div className="card-header">
              <h3 className="card-title">🏆 Top Selling Products</h3>
            </div>
            <div className="card-body">
              {data.topSalesProducts.length === 0 ? (
                <div className="empty-state">
                  <p>No sales data available</p>
                </div>
              ) : (
                <table>
                  <thead>
                    <tr>
                      <th>Product</th>
                      <th>Price</th>
                      <th>Sold</th>
                      <th>Revenue</th>
                    </tr>
                  </thead>
                  <tbody>
                    {data.topSalesProducts.map((product, index) => (
                      <tr key={product._id}>
                        <td>
                          <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
                            <span
                              style={{
                                background: "var(--primary-light)",
                                color: "var(--primary)",
                                padding: "0.25rem 0.5rem",
                                borderRadius: "4px",
                                fontSize: "0.75rem",
                                fontWeight: 600,
                              }}
                            >
                              #{index + 1}
                            </span>
                            <span style={{ fontWeight: 500 }}>{product.productName}</span>
                          </div>
                        </td>
                        <td>${product.unitPrice.toFixed(2)}</td>
                        <td>
                          <span className="badge badge-success">{product.soldQuantity} units</span>
                        </td>
                        <td style={{ fontWeight: 600, color: "var(--primary)" }}>
                          ${(product.unitPrice * product.soldQuantity).toFixed(2)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          </div>
        </>
      )}
    </section>
  );
}
