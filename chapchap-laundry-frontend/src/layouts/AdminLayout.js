
import React, { useState } from 'react';
import { Layout, Menu, Button } from 'antd';
import { Link, useLocation } from 'react-router-dom';
import {
  DashboardOutlined,
  UserOutlined,
  QuestionCircleOutlined,
  DollarOutlined,
  CreditCardOutlined,
  NotificationOutlined,
  RobotOutlined,
  SettingOutlined,
  MenuUnfoldOutlined,
  MenuFoldOutlined
} from '@ant-design/icons';
import './AdminLayout.css';

// Use the logo from the public folder
const logoUrl = process.env.PUBLIC_URL + '/logo.png';

const { Sider, Content } = Layout;

const adminMenuItems = [
  { key: 'dashboard', icon: <DashboardOutlined />, label: <Link to="/admin">Dashboard</Link> },
  { key: 'orders', icon: <CreditCardOutlined />, label: <Link to="/admin/orders">Orders</Link> },
  { key: 'users', icon: <UserOutlined />, label: <Link to="/admin/users">Users</Link> },
  { key: 'faqs', icon: <QuestionCircleOutlined />, label: <Link to="/admin/faqs">FAQs</Link> },
  { key: 'prices', icon: <DollarOutlined />, label: <Link to="/admin/prices">Prices</Link> },
  { key: 'payments', icon: <CreditCardOutlined />, label: <Link to="/admin/payments">Payments</Link> },
  { key: 'chatbot', icon: <RobotOutlined />, label: <Link to="/admin/chatbot">Chatbot</Link> },
];


export default function AdminLayout({ children }) {
  const location = useLocation();
  let selectedKey = 'dashboard';
  if (location.pathname.startsWith('/admin/orders')) selectedKey = 'orders';
  if (location.pathname.startsWith('/admin/users')) selectedKey = 'users';
  if (location.pathname.startsWith('/admin/faqs')) selectedKey = 'faqs';
  if (location.pathname.startsWith('/admin/prices')) selectedKey = 'prices';
  if (location.pathname.startsWith('/admin/payments')) selectedKey = 'payments';
  if (location.pathname.startsWith('/admin/chatbot')) selectedKey = 'chatbot';

  const [collapsed, setCollapsed] = useState(false);

  return (
    <Layout style={{ minHeight: '100vh' }}>
      <Sider
        width={220}
        collapsible
        collapsed={collapsed}
        onCollapse={setCollapsed}
        style={{ background: 'var(--sidebar-bg)' }}
        trigger={null}
        breakpoint="md"
        onBreakpoint={broken => setCollapsed(broken)}
      >
        <div className="sidebar-logo">
          <img src={logoUrl} alt="Logo" className="sidebar-logo-img" />
          {!collapsed && <span className="sidebar-title">ChapChap Laundry</span>}
        </div>
        <Menu
          theme="dark"
          mode="inline"
          selectedKeys={[selectedKey]}
          items={adminMenuItems}
          style={{ borderRight: 0, background: 'var(--sidebar-bg)' }}
        />
        <div className="sidebar-toggle-mobile">
          <Button
            type="text"
            icon={<MenuUnfoldOutlined />}
            onClick={() => setCollapsed(!collapsed)}
            style={{ color: '#fff', fontSize: 22 }}
          />
        </div>
      </Sider>
      <Layout>
        <Content style={{ margin: 0, padding: 32, background: '#f6f8fa', minHeight: 280 }}>
          {children}
        </Content>
      </Layout>
    </Layout>
  );
}
