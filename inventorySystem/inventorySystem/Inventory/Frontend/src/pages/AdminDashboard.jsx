import './AdminDashboard.css';

import React, { useEffect, useState } from 'react';
import { Link, Route, Routes, useNavigate } from 'react-router-dom';

import AddProduct from '../components/AddProduct';
import ProductList from '../components/ProductList';
import AdminMessages from './AdminMessages';
import ViewOrders from './ViewOrders';

// ------------------ Welcome Section ------------------
function AdminWelcome({ stats }) {
  return (
    <div className="admin-welcome">
      <h2>Welcome </h2>
      <p>Here’s an overview of your inventory system:</p>

      <div className="stats-cards">
        <div className="stat-card">
          <h3>{stats.products}</h3>
          <p>Total Products</p>
        </div>
        <div className="stat-card">
          <h3>{stats.orders}</h3>
          <p>Total Orders</p>
        </div>
        <div className="stat-card">
  <h3>{stats.messages.count}</h3>
  <p>Total Messages</p>
</div>


       <div className={`stat-card ${stats.messages?.count > 0 ? "alert" : ""}`}>
  <h3>{stats.messages?.count || 0}</h3>
  <p>Low Stock Items</p>
  {stats.messages?.count > 0 && (
    <span className="low-stock-alert">⚠ Restock Needed!</span>
  )}
</div>


      </div>
    </div>
  );
}

// ------------------ Main Admin Dashboard ------------------
export default function AdminDashboard() {
  const navigate = useNavigate();
  const [stats, setStats] = useState({
    products: 0,
    orders: 0,
    messages: 0,
    lowStock: 0, // ✅ added field
  });

  // Fetch stats from backend when dashboard loads
  useEffect(() => {
    const fetchStats = async () => {
      try {
        // get normal stats
        const res = await fetch("http://localhost:5000/api/admin/stats");
        const data = await res.json();

        // get inventory list for low stock calculation
        const lowStockRes = await fetch("http://localhost:5000/api/inventory");
        const inventory = await lowStockRes.json();
        const lowStockCount = inventory.filter((p) => p.stock < 10).length;

        setStats({ ...data, lowStock: lowStockCount });
      } catch (err) {
        console.error("Error fetching stats:", err);
      }
    };

    fetchStats();
  }, []);

  const handleLogout = () => {
    localStorage.removeItem('isAdmin');
    navigate('/adminLogin', { replace: true });
  };

  return (
    <div className="admin-layout">
      {/* Sidebar */}
      <aside className="admin-sidebar">
        <nav>
          <ul>
            <li>
              <Link to="/admin/dashboard/">Dashboard</Link>
            </li>
            <li>
              <Link to="/admin/dashboard/add-product">➕ Add Product</Link>
            </li>
            <li>
              <Link to="/admin/dashboard/view-products">
                🛒 View Products
                {/* ✅ Red badge for low stock */}
                {stats.lowStock > 0 && (
                  <span className="sidebar-alert">{stats.lowStock}</span>
                )}
              </Link>
            </li>
            <li>
              <Link to="/admin/dashboard/view-orders">📦 View Orders</Link>
            </li>
            <li>
              <Link to="/admin/dashboard/view-messages">💬 View Messages</Link>
            </li>
          </ul>
          <button className="btn-logout" onClick={handleLogout}>
            Logout
          </button>
        </nav>
      </aside>

      {/* Content */}
      <main className="admin-content">
        <Routes>
          <Route index element={<AdminWelcome stats={stats} />} />
          <Route path="add-product" element={<AddProduct />} />
          <Route path="view-products" element={<ProductList isAdmin={true} />} />
          <Route path="view-orders" element={<ViewOrders />} />
          <Route path="view-messages" element={<AdminMessages />} />
        </Routes>
      </main>
    </div>
  );
}
