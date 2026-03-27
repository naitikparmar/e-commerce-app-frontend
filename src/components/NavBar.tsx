import { Link, NavLink, useNavigate } from "react-router-dom";
import { useAppDispatch, useAppSelector } from "../store";
import { clearCartState, selectCartCount } from "../store/slices/cartSlice";
import { logout } from "../store/slices/authSlice";
import { showModal } from "../store/slices/uiSlice";

export function NavBar() {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const user = useAppSelector((state) => state.auth.user);
  const cartCount = useAppSelector(selectCartCount);

  const handleLogoutRequest = (): void => {
    dispatch(
      showModal({
        type: "warning",
        title: "Log out?",
        message: "Are you sure you want to log out?",
        confirmText: "Log out",
        cancelText: "Stay signed in",
        onConfirm: () => {
          dispatch(logout());
          dispatch(clearCartState());
          navigate("/", { replace: true });
        },
      })
    );
  };

  return (
    <header className="nav">
      <div className="nav-content">
        <Link to="/" className="nav-brand">
          🛒 ShopHub
        </Link>
        <nav className="nav-links">
          <NavLink to="/" end className={({ isActive }) => (isActive ? "nav-link nav-link-active" : "nav-link")}>
            Products
          </NavLink>
          {user?.role === "seller" && (
            <NavLink
              to="/seller/products"
              className={({ isActive }) => (isActive ? "nav-link nav-link-active" : "nav-link")}
            >
              My Products
            </NavLink>
          )}
          {user?.role === "customer" && (
            <>
              <NavLink
                to="/customer/cart"
                className={({ isActive }) =>
                  `cart-link nav-link${isActive ? " nav-link-active" : ""}`
                }
              >
                Cart
                {cartCount > 0 && <span className="cart-badge">{cartCount}</span>}
              </NavLink>
              <NavLink
                to="/customer/orders"
                className={({ isActive }) => (isActive ? "nav-link nav-link-active" : "nav-link")}
              >
                Orders
              </NavLink>
            </>
          )}
          {user?.role === "admin" && (
            <>
              <NavLink
                to="/admin/dashboard"
                className={({ isActive }) => (isActive ? "nav-link nav-link-active" : "nav-link")}
              >
                Dashboard
              </NavLink>
              <NavLink
                to="/admin/products"
                className={({ isActive }) => (isActive ? "nav-link nav-link-active" : "nav-link")}
              >
                Products
              </NavLink>
              <NavLink
                to="/admin/transactions"
                className={({ isActive }) => (isActive ? "nav-link nav-link-active" : "nav-link")}
              >
                Transactions
              </NavLink>
              <NavLink
                to="/admin/sellers"
                className={({ isActive }) => (isActive ? "nav-link nav-link-active" : "nav-link")}
              >
                Manage Sellers
              </NavLink>
              <NavLink
                to="/admin/customers"
                className={({ isActive }) => (isActive ? "nav-link nav-link-active" : "nav-link")}
              >
                View Customers
              </NavLink>
            </>
          )}
          {user && (
            <NavLink
              to="/profile"
              className={({ isActive }) => (isActive ? "nav-link nav-link-active" : "nav-link")}
            >
              Profile
            </NavLink>
          )}
        </nav>
        <div className="nav-actions">
          {user ? (
            <>
              <span className="nav-user">👤 {user.name}</span>
              <button onClick={handleLogoutRequest} type="button" className="btn btn-secondary btn-sm">
                Logout
              </button>
            </>
          ) : (
            <>
              <NavLink
                to="/login"
                className={({ isActive }) =>
                  `btn btn-secondary btn-sm${isActive ? " btn-nav-auth-active" : ""}`
                }
              >
                Login
              </NavLink>
              <NavLink
                to="/register"
                className={({ isActive }) =>
                  `btn btn-primary btn-sm${isActive ? " btn-nav-auth-active" : ""}`
                }
              >
                Sign Up
              </NavLink>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
