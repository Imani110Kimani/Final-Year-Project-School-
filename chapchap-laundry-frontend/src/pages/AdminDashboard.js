
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar } from 'recharts';
import React, { useEffect, useState } from 'react';
import { Typography, Button, Tag, Select, message, Input } from 'antd';
import './AdminDashboard.css';





function AdminDashboard() {
    // State variables
    const [orders, setOrders] = useState([]);
    const [statusUpdating, setStatusUpdating] = useState({});
    const [analytics, setAnalytics] = useState(null);
    const [statusFilter, setStatusFilter] = useState('');
    const [searchText, setSearchText] = useState('');

    // Table columns for recent orders
    const columns = [
      { title: 'Order ID', dataIndex: 'id', key: 'id' },
      { title: 'User', dataIndex: ['User', 'name'], key: 'user', render: (name, record) => name || record.User?.email || 'N/A' },
      { title: 'Service', dataIndex: 'service', key: 'service' },
      { title: 'Type', dataIndex: 'type', key: 'type' },
      { title: 'Date', dataIndex: 'date', key: 'date', render: date => date ? new Date(date).toLocaleDateString() : '' },
      { title: 'Time', dataIndex: 'time', key: 'time' },
      { title: 'Location', dataIndex: 'location', key: 'location' },
      { title: 'Status', dataIndex: 'status', key: 'status', render: (status, record) => {
        // Always use number for status
        const statusNum = typeof status === 'number' ? status : { 'Pending': 1, 'In Progress': 2, 'Completed': 3 }[status] || 1;
        const statusLabels = { 1: 'Pending', 2: 'In Progress', 3: 'Completed' };
        const displayStatus = record.statusString || statusLabels[statusNum];
        return (
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <Select
              value={statusNum}
              style={{ width: 140 }}
              onChange={num => handleStatusChange(record.id, num)}
              disabled={statusUpdating[record.id]}
            >
              <Select.Option value={1}>1 - Pending</Select.Option>
              <Select.Option value={2}>2 - In Progress</Select.Option>
              <Select.Option value={3}>3 - Completed</Select.Option>
            </Select>
            <span style={{ fontWeight: 500, color: '#555' }}>{displayStatus}</span>
          </div>
        );
      }
    },
    { title: 'Completed Amount', dataIndex: 'completedAmount', key: 'completedAmount', render: (amount, record) => record.status === 3 ? (amount ? `Ksh ${amount}` : '-') : '-' },
    { title: 'Paid Amount', dataIndex: 'paidAmount', key: 'paidAmount', render: (amount, record) => record.status === 3 ? (
      <Input
        style={{ width: 100 }}
        value={amount || ''}
        placeholder="Enter paid"
        onChange={e => handlePaidAmountChange(record.id, e.target.value)}
      />
    ) : '-' },
    { title: 'Notify', key: 'notify', render: (_, record) => {
      // Only show button for completed orders
      const statusNum = typeof record.status === 'number' ? record.status : { 'Pending': 1, 'In Progress': 2, 'Completed': 3 }[record.status] || 1;
      if (statusNum === 3) {
        return (
          <Button
            size="small"
            type="primary"
            onClick={async () => {
              const token = localStorage.getItem('token');
              try {
                const res = await fetch(`http://localhost:5000/orders/${record.id}/send-email`, {
                  method: 'POST',
                  headers: {
                    'Authorization': `Bearer ${token}`,
                  },
                });
                const data = await res.json();
                if (res.ok) {
                  message.success('Completion email sent to user.');
                } else {
                  message.error(data.error || 'Failed to send email');
                }
              } catch (err) {
                message.error('Network error. Try again.');
              }
            }}
          >Send Email</Button>
        );
      }
      return <Tag color="default">No action</Tag>;
    } },
  ];

  // Fetch orders
  const fetchOrders = () => {
    const token = localStorage.getItem('token');
    fetch('http://localhost:5000/orders', {
      headers: { 'Authorization': `Bearer ${token}` }
    })
      .then(res => res.json())
      .then(data => {
        setOrders(data.orders || []);
      })
      .catch(() => {
        setOrders([]);
      });

  // (duplicate fetchAnalytics removed)
  };

  // Fetch analytics
  const fetchAnalytics = () => {
    const token = localStorage.getItem('token');
    fetch('http://localhost:5000/analytics/summary', {
      headers: { 'Authorization': `Bearer ${token}` }
    })
      .then(res => res.json())
      .then(data => {
        setAnalytics(data);
      })
      .catch(() => {
        setAnalytics(null);
      });
  };

  // Initial fetch and polling
  useEffect(() => {
    fetchOrders();
    fetchAnalytics();
    const interval = setInterval(() => {
      fetchOrders();
      fetchAnalytics();
    }, 15000); // 15 seconds
    return () => clearInterval(interval);
  }, []);


  const handleStatusChange = async (orderId, statusNum) => {
    setStatusUpdating(prev => ({ ...prev, [orderId]: true }));
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`http://localhost:5000/orders/${orderId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify({ status: statusNum })
      });
      const data = await res.json();
      if (res.ok) {
        setOrders(orders => orders.map(o => {
          if (o.id === orderId) {
            return {
              ...o,
              status: statusNum,
              statusString: data.order?.statusString || ({ 1: 'Pending', 2: 'In Progress', 3: 'Completed' }[statusNum] || 'Pending'),
              completedAmount: data.order?.completedAmount,
              paidAmount: data.order?.paidAmount
            };
          }
          return o;
        }));
        if (data.order?.emailSent) {
          message.success('Order status updated. Completion and invoice emails sent to customer.');
        } else if (statusNum === 3) {
          const backendError = data.order?.emailError || data.error || '';
          message.warning('Order status updated, but emails could not be sent.' + (backendError ? `\nBackend error: ${backendError}` : ''));
        } else {
          message.success('Order status updated.');
        }
      } else {
        message.error(data.error || 'Failed to update status');
      }
    } catch (err) {
      message.error('Network error. Try again.');
    }
    setStatusUpdating(prev => ({ ...prev, [orderId]: false }));
  };

  // Handle paid amount change for part payments
  const handlePaidAmountChange = async (orderId, paidAmount) => {
    setStatusUpdating(prev => ({ ...prev, [orderId]: true }));
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`http://localhost:5000/orders/${orderId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify({ status: 3, paidAmount })
      });
      const data = await res.json();
      if (res.ok) {
        setOrders(orders => orders.map(o => {
          if (o.id === orderId) {
            return {
              ...o,
              paidAmount: data.order?.paidAmount
            };
          }
          return o;
        }));
        message.success('Paid amount updated.');
      } else {
        message.error(data.error || 'Failed to update paid amount');
      }
    } catch (err) {
      message.error('Network error. Try again.');
    }
    setStatusUpdating(prev => ({ ...prev, [orderId]: false }));
  };


  // Filtered and searched orders (limit to 5 most recent for dashboard)
  const recentOrders = orders
    .filter(order => {
      const statusMatch = statusFilter ? order.status === statusFilter : true;
      const search = searchText.trim().toLowerCase();
      let userName = '';
      if (order.User && order.User.name) userName = order.User.name.toLowerCase();
      const idMatch = order.id && order.id.toString().includes(search);
      const userMatch = userName.includes(search);
      return statusMatch && (search === '' || idMatch || userMatch);
    })
    .sort((a, b) => new Date(b.date) - new Date(a.date))
    .slice(0, 5);

  return (
    <div style={{ maxWidth: 1200, margin: '0 auto', padding: '32px 16px', background: 'linear-gradient(135deg, #f7fafc 60%, #e3e9f7 100%)', minHeight: '100vh', fontFamily: 'Segoe UI, Roboto, Arial, sans-serif' }}>
      {/* Welcome and Summary Cards Section */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 32, flexWrap: 'wrap' }}>
        <div style={{ minWidth: 220 }}>
          <Typography.Title level={2} style={{ marginBottom: 0, fontWeight: 800, fontFamily: 'inherit', color: '#223354', letterSpacing: 1 }}>Welcome, Admin</Typography.Title>
          <Typography.Text type="secondary" style={{ fontSize: 17, color: '#6c7a89' }}>Here is your latest overview and activity summary.</Typography.Text>
        </div>

      </div>
      <div style={{ display: 'flex', gap: 24, marginBottom: 40, flexWrap: 'wrap' }}>
        <div style={{ flex: 1, minWidth: 210, background: '#fff', borderRadius: 16, padding: 24, boxShadow: '0 2px 12px rgba(34,51,84,0.06)', marginBottom: 12, display: 'flex', flexDirection: 'column', alignItems: 'flex-start' }}>
          <span style={{ fontSize: 15, color: '#8a99b3', marginBottom: 6, fontWeight: 500 }}>Total Orders</span>
          <span style={{ fontWeight: 800, fontSize: 30, color: '#223354', fontFamily: 'inherit' }}>{analytics?.orderCount ?? 0}</span>
        </div>
        <div style={{ flex: 1, minWidth: 210, background: '#fff', borderRadius: 16, padding: 24, boxShadow: '0 2px 12px rgba(34,51,84,0.06)', marginBottom: 12, display: 'flex', flexDirection: 'column', alignItems: 'flex-start' }}>
          <span style={{ fontSize: 15, color: '#8a99b3', marginBottom: 6, fontWeight: 500 }}>Total Revenue</span>
          <span style={{ fontWeight: 800, fontSize: 30, color: '#2DE2C5', fontFamily: 'inherit' }}>Ksh {analytics?.revenue ?? 0}</span>
        </div>
        <div style={{ flex: 1, minWidth: 210, background: '#fff', borderRadius: 16, padding: 24, boxShadow: '0 2px 12px rgba(34,51,84,0.06)', marginBottom: 12, display: 'flex', flexDirection: 'column', alignItems: 'flex-start' }}>
          <span style={{ fontSize: 15, color: '#8a99b3', marginBottom: 6, fontWeight: 500 }}>Active Users</span>
          <span style={{ fontWeight: 800, fontSize: 30, color: '#223354', fontFamily: 'inherit' }}>{analytics?.userCount ?? 0}</span>
        </div>
        <div style={{ flex: 1, minWidth: 210, background: '#fff', borderRadius: 16, padding: 24, boxShadow: '0 2px 12px rgba(34,51,84,0.06)', marginBottom: 12, display: 'flex', flexDirection: 'column', alignItems: 'flex-start' }}>
          <span style={{ fontSize: 15, color: '#8a99b3', marginBottom: 6, fontWeight: 500 }}>Orders In Progress</span>
          <span style={{ fontWeight: 800, fontSize: 30, color: '#f5a623', fontFamily: 'inherit' }}>{
            (() => {
              if (!analytics?.ordersByStatus) return 0;
              // Support both string and numeric status
              const match = analytics.ordersByStatus.find(s =>
                s.status === 'In Progress' || s.status === 2 || s.status ===  "2"
              );
              return match?.count ?? 0;
            })()
          }</span>
        </div>
      </div>

      {/* Analytics Charts Section */}
      <div style={{ display: 'flex', gap: 32, marginBottom: 40, flexWrap: 'wrap' }}>
        {/* Orders by Status Bar Chart */}
        <div style={{ flex: 1, minWidth: 320, background: '#fff', borderRadius: 16, boxShadow: '0 2px 12px rgba(34,51,84,0.06)', padding: 24, marginBottom: 12 }}>
          <Typography.Title level={5} style={{ marginBottom: 12, fontWeight: 700, fontFamily: 'inherit', color: '#223354' }}>Orders by Status</Typography.Title>
          {analytics?.ordersByStatus && analytics.ordersByStatus.length > 0 ? (
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={analytics.ordersByStatus} margin={{ top: 8, right: 16, left: 0, bottom: 8 }}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="status" style={{ fontFamily: 'inherit' }} />
                <YAxis allowDecimals={false} />
                <Tooltip />
                <Bar dataKey="count" fill="#2DE2C5" radius={[8,8,0,0]} />
              </BarChart>
            </ResponsiveContainer>
          ) : <span style={{ color: '#888' }}>No data</span>}
        </div>
        {/* Revenue Line Chart (Demo Data) */}
        {/* Revenue chart removed: show only real analytics if available */}
              <div style={{ flex: 1, minWidth: 320, background: '#fff', borderRadius: 16, boxShadow: '0 2px 12px rgba(34,51,84,0.06)', padding: 24, marginBottom: 12 }}>
                <Typography.Title level={5} style={{ marginBottom: 12, fontWeight: 700, fontFamily: 'inherit', color: '#223354' }}>Revenue</Typography.Title>
                <ResponsiveContainer width="100%" height={220}>
                  <LineChart
                    data={[
                      { day: 'Mon', revenue: 1200 },
                      { day: 'Tue', revenue: 1800 },
                      { day: 'Wed', revenue: 3200 },
                      { day: 'Thu', revenue: 4000 },
                      { day: 'Fri', revenue: 6000 },
                      { day: 'Sat', revenue: 7000 },
                      { day: 'Sun', revenue: 6500 },
                    ]}
                    margin={{ top: 8, right: 16, left: 0, bottom: 8 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="day" style={{ fontFamily: 'inherit' }} />
                    <YAxis />
                    <Tooltip />
                    <Line type="monotone" dataKey="revenue" stroke="#223354" strokeWidth={3} dot={false} activeDot={{ r: 7 }} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
      </div>
      {/* Manual Refresh Button */}
      <div style={{ display: 'flex', gap: 16, marginBottom: 16, alignItems: 'center' }}>
        <Button onClick={() => { fetchOrders(); fetchAnalytics(); }}>
          Refresh Data
        </Button>
        <Select
          placeholder="Filter by Status"
          value={statusFilter || undefined}
          onChange={val => setStatusFilter(val)}
          allowClear
          style={{ width: 180 }}
        >
          <Select.Option value="Pending">Pending</Select.Option>
          <Select.Option value="In Progress">In Progress</Select.Option>
          <Select.Option value="Completed">Completed</Select.Option>
        </Select>
        <Input.Search
          placeholder="Search by User or Order ID"
          value={searchText}
          onChange={e => setSearchText(e.target.value)}
          style={{ width: 240 }}
          allowClear
        />
      </div>


      {/* Recent Panels Section */}
      <div style={{ display: 'flex', gap: 32, marginBottom: 32, flexWrap: 'wrap' }}>
        {/* Recent Orders Table */}
        <div style={{ flex: 1, minWidth: 260, background: '#fff', borderRadius: 16, boxShadow: '0 2px 12px rgba(34,51,84,0.06)', padding: 24, marginBottom: 12 }}>
          <Typography.Title level={4} style={{ marginBottom: 16, fontWeight: 700, fontFamily: 'inherit', color: '#223354' }}>Recent Orders</Typography.Title>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 15 }}>
            <thead>
              <tr style={{ background: '#f7f7f7' }}>
                <th style={{ textAlign: 'left', padding: '8px 10px', fontWeight: 600, color: '#6c7a89' }}>Customer</th>
                <th style={{ textAlign: 'left', padding: '8px 10px', fontWeight: 600, color: '#6c7a89' }}>Service</th>
                <th style={{ textAlign: 'left', padding: '8px 10px', fontWeight: 600, color: '#6c7a89' }}>Status</th>
              </tr>
            </thead>
            <tbody>
              {orders.slice(-8).reverse().map(order => (
                <tr key={order.id} style={{ borderBottom: '1px solid #f0f0f0' }}>
                  <td style={{ padding: '8px 10px', whiteSpace: 'nowrap', textOverflow: 'ellipsis', overflow: 'hidden', maxWidth: 120 }}>{order.User?.name || order.User?.email || 'N/A'}</td>
                  <td style={{ padding: '8px 10px', color: '#888' }}>{order.service}</td>
                  <td style={{ padding: '8px 10px', color: '#1890ff' }}>{
                    (() => {
                      if (typeof order.status === 'string') return order.status;
                      const statusLabels = { 1: 'Pending', 2: 'In Progress', 3: 'Completed' };
                      return statusLabels[order.status] || order.status;
                    })()
                  }</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {/* Recent Customers Table */}
        <div style={{ flex: 1, minWidth: 260, background: '#fff', borderRadius: 16, boxShadow: '0 2px 12px rgba(34,51,84,0.06)', padding: 24, marginBottom: 12 }}>
          <Typography.Title level={4} style={{ marginBottom: 16, fontWeight: 700, fontFamily: 'inherit', color: '#223354' }}>Recent Customers</Typography.Title>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 15 }}>
            <thead>
              <tr style={{ background: '#f7f7f7' }}>
                <th style={{ textAlign: 'left', padding: '8px 10px', fontWeight: 600, color: '#6c7a89' }}>Name</th>
                <th style={{ textAlign: 'left', padding: '8px 10px', fontWeight: 600, color: '#6c7a89' }}>Email</th>
              </tr>
            </thead>
            <tbody>
              {(() => {
                const recentCustomers = [];
                const seen = new Set();
                for (let i = orders.length - 1; i >= 0 && recentCustomers.length < 8; i--) {
                  const user = orders[i].User;
                  if (user && user.email && !seen.has(user.email)) {
                    seen.add(user.email);
                    recentCustomers.push(user);
                  }
                }
                return recentCustomers.length === 0 ? (
                  <tr><td colSpan={2} style={{ color: '#888', padding: '8px 10px' }}>No recent customers found.</td></tr>
                ) : (
                  recentCustomers.map((user, idx) => (
                    <tr key={user.email + idx} style={{ borderBottom: '1px solid #f0f0f0' }}>
                      <td style={{ padding: '8px 10px', whiteSpace: 'nowrap', textOverflow: 'ellipsis', overflow: 'hidden', maxWidth: 120 }}>{user.name || user.email}</td>
                      <td style={{ padding: '8px 10px', color: '#888' }}>{user.email}</td>
                    </tr>
                  ))
                );
              })()}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

export default AdminDashboard;
