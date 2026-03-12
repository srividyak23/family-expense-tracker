import { useAuth } from '../../context/AuthContext';

export default function Navbar({ onAddTransaction }) {
  const { user, logout } = useAuth();

  return (
    <nav className="navbar">
      <div className="navbar-brand">
        <span className="navbar-logo">💰</span>
        <span className="navbar-title">Family Expense Tracker</span>
      </div>
      <div className="navbar-actions">
        <span className="navbar-user">Hi, {user?.name?.split(' ')[0]}</span>
        <button className="btn-add" onClick={onAddTransaction}>
          + Add Transaction
        </button>
        <button className="btn-logout" onClick={logout}>
          Logout
        </button>
      </div>
    </nav>
  );
}
