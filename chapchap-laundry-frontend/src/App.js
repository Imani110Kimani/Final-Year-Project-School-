import PayPage from './pages/PayPage';
import React from 'react';
import { BrowserRouter as Router, Routes, Route, Link, useLocation, useNavigate } from 'react-router-dom';
import { Layout, Menu, Dropdown } from 'antd';


import Home from './pages/Home';
// import PayPage from './pages/PayPage';
import Login from './pages/Login';
import Register from './pages/Register';
import CustomerPortal from './pages/CustomerPortal';
import AdminDashboard from './pages/AdminDashboard';
import AdminUsers from './pages/AdminUsers';
import AdminFAQs from './pages/AdminFAQs';
import Profile from './pages/Profile';
import ResetPassword from './pages/ResetPassword';
import Chatbot from './pages/Chatbot';
import AdminPrices from './pages/AdminPrices';
import AdminPayments from './pages/AdminPayments';
import AdminNotifications from './pages/AdminNotifications';
import { AuthProvider, useAuth } from './context/AuthContext';
import AdminChatbot from './pages/AdminChatbot';
import AdminSettings from './pages/AdminSettings';
import AdminLayout from './layouts/AdminLayout';
import AdminOrders from './pages/AdminOrders';
// import PayPage from './pages/PayPage';
// Protects a route so only users with the required role can access
function ProtectedRoute({ children, requiredRole }) {
  const { user } = useAuth();
  if (!user) {
    // Not logged in
    window.location.href = '/login';
    return null;
  }
  if (requiredRole && user.role !== requiredRole) {
    // Not authorized
    window.location.href = '/';
    return null;
  }
  return children;
}

const { Header, Content } = Layout;

function AppLayout() {
  const location = useLocation();
  const navigate = useNavigate();
  const { user } = useAuth();

  // Helper to scroll to section on Home page
  const scrollToSection = (id) => {
    if (location.pathname !== '/') {
      navigate('/');
      setTimeout(() => {
        const el = document.getElementById(id);
        if (el) el.scrollIntoView({ behavior: 'smooth' });
      }, 100);
    } else {
      const el = document.getElementById(id);
      if (el) el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  // Admin dropdown menu
  const adminMenu = (
    <Menu>
      <Menu.Item key="admin-dashboard">
        <Link to="/admin">Dashboard</Link>
      </Menu.Item>
      <Menu.Item key="admin-users">
        <Link to="/admin/users">User Management</Link>
      </Menu.Item>
      <Menu.Item key="admin-faqs">
        <Link to="/admin/faqs">FAQ Management</Link>
      </Menu.Item>
    </Menu>
  );

  return (
    <Layout style={{ minHeight: '100vh' }}>
      {/* Only show main header on non-admin, non-customer pages */}
      {location.pathname !== '/customer' && !location.pathname.startsWith('/admin') && (
        <Header style={{
          background: 'var(--header-bg)',
          boxShadow: '0 2px 8px rgba(24,144,255,0.08)',
          position: 'sticky',
          top: 0,
          zIndex: 100,
          padding: 0
        }}>
          <div style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            maxWidth: 1200,
            margin: '0 auto',
            width: '100%',
            padding: '0 32px',
            minHeight: 64
          }}>
            {/* Logo and Brand */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <img src="/logo.png" alt="Logo" style={{ height: 40, width: 40, borderRadius: 8, background: '#fff', boxShadow: '0 1px 4px rgba(0,0,0,0.07)' }} />
              <span style={{ color: 'var(--header-text)', fontWeight: 700, fontSize: 22, letterSpacing: 1 }}>ChapChap Laundry</span>
            </div>
            {/* Main Menu */}
            <Menu theme="dark" mode="horizontal" defaultSelectedKeys={['home']} style={{ flex: 1, background: 'transparent', borderBottom: 'none', marginLeft: 32 }}>
              <Menu.Item key="home">
                <Link to="/">Home</Link>
              </Menu.Item>
              <Menu.Item key="about">
                <button style={{ background: 'none', border: 'none', color: 'inherit', cursor: 'pointer', font: 'inherit' }} onClick={() => scrollToSection('about')}>About Us</button>
              </Menu.Item>
              <Menu.Item key="services">
                <button style={{ background: 'none', border: 'none', color: 'inherit', cursor: 'pointer', font: 'inherit' }} onClick={() => scrollToSection('services')}>Services</button>
              </Menu.Item>
              <Menu.Item key="contact">
                <button style={{ background: 'none', border: 'none', color: 'inherit', cursor: 'pointer', font: 'inherit' }} onClick={() => scrollToSection('contact')}>Contact Us</button>
              </Menu.Item>
              {user && user.role === 'admin' && (
                <Menu.Item key="admin-menu" style={{ minWidth: 160 }}>
                  <Dropdown overlay={adminMenu} placement="bottomLeft">
                    <span style={{ color: '#fff', cursor: 'pointer' }}>Admin ▾</span>
                  </Dropdown>
                </Menu.Item>
              )}
            </Menu>
            {/* Profile/Login Menu */}
            <Menu theme="dark" mode="horizontal" style={{ minWidth: 120, justifyContent: 'flex-end', background: 'transparent', borderBottom: 'none' }}>
              <Menu.Item key="login">
                <Link to="/login">Login</Link>
              </Menu.Item>
            </Menu>
          </div>
        </Header>
      )}
      <Content style={{ padding: '0px' }}>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/customer" element={<CustomerPortal />} />
          {/* Admin routes with separate layout */}
          <Route path="/admin" element={
            <ProtectedRoute requiredRole="admin">
              <AdminLayout><AdminDashboard /></AdminLayout>
            </ProtectedRoute>
          } />
          <Route path="/admin/users" element={
            <ProtectedRoute requiredRole="admin">
              <AdminLayout><AdminUsers /></AdminLayout>
            </ProtectedRoute>
          } />
          <Route path="/admin/orders" element={
            <ProtectedRoute requiredRole="admin">
              <AdminLayout><AdminOrders /></AdminLayout>
            </ProtectedRoute>
          } />
          <Route path="/admin/faqs" element={
            <ProtectedRoute requiredRole="admin">
              <AdminLayout><AdminFAQs /></AdminLayout>
            </ProtectedRoute>
          } />
          <Route path="/admin/prices" element={
            <ProtectedRoute requiredRole="admin">
              <AdminLayout><AdminPrices /></AdminLayout>
            </ProtectedRoute>
          } />
          <Route path="/admin/payments" element={
            <ProtectedRoute requiredRole="admin">
              <AdminLayout><AdminPayments /></AdminLayout>
            </ProtectedRoute>
          } />
            <Route path="/admin/chatbot" element={
            <ProtectedRoute requiredRole="admin">
              <AdminLayout><AdminNotifications /></AdminLayout>
            </ProtectedRoute>
          } />
            <Route path="/admin/settings" element={
              <ProtectedRoute requiredRole="admin">
                <AdminLayout><AdminSettings /></AdminLayout>
              </ProtectedRoute>
            } />
          <Route path="/admin/chatbot" element={
            <ProtectedRoute requiredRole="admin">
              <AdminLayout><AdminChatbot /></AdminLayout>
            </ProtectedRoute>
          } />
          <Route path="/profile" element={<Profile />} />
          <Route path="/reset-password" element={<ResetPassword />} />
          <Route path="/chatbot" element={<Chatbot />} />
          <Route path="/pay" element={<PayPage />} />
        </Routes>
      </Content>
    </Layout>
  );
}

function App() {
  return (
    <Router>
      <AuthProvider>
        <AppLayout />
      </AuthProvider>
    </Router>
  );
}

export default App;
