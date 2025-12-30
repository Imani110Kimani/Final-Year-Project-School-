import React, { useState, useEffect } from 'react';
import { Table, Button, Select, Input, Typography } from 'antd';

function AdminOrders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(false);
  const [statusFilter, setStatusFilter] = useState('');
  const [searchText, setSearchText] = useState('');

  useEffect(() => {
    fetchOrders();
  }, []);

  const fetchOrders = () => {
    setLoading(true);
    const token = localStorage.getItem('token');
    fetch('http://localhost:5000/orders', {
      headers: { 'Authorization': `Bearer ${token}` }
    })
      .then(res => res.json())
      .then(data => {
        setOrders(data.orders || []);
        setLoading(false);
      })
      .catch(() => {
        setOrders([]);
        setLoading(false);
      });
  };

  const columns = [
    { title: 'Order ID', dataIndex: 'id', key: 'id' },
    { title: 'User', dataIndex: ['User', 'name'], key: 'user', render: (name, record) => name || record.User?.email || 'N/A' },
    { title: 'Service', dataIndex: 'service', key: 'service' },
    { title: 'Type', dataIndex: 'type', key: 'type' },
    { title: 'Date', dataIndex: 'date', key: 'date', render: date => date ? new Date(date).toLocaleDateString() : '' },
    { title: 'Time', dataIndex: 'time', key: 'time' },
    { title: 'Location', dataIndex: 'location', key: 'location' },
    { title: 'Status', dataIndex: 'status', key: 'status', render: (status, record) => {
      const statusNum = typeof status === 'number' ? status : { 'Pending': 1, 'In Progress': 2, 'Completed': 3 }[status] || 1;
      const statusLabels = { 1: 'Pending', 2: 'In Progress', 3: 'Completed' };
      const displayStatus = record.statusString || statusLabels[statusNum];
      return (
        <Select
          value={statusNum}
          style={{ width: 120 }}
          onChange={async (newStatus) => {
            // Always send integer status
            const statusMap = { 'Pending': 1, 'In Progress': 2, 'Completed': 3 };
            const statusInt = typeof newStatus === 'number' ? newStatus : statusMap[newStatus] || 1;
            const token = localStorage.getItem('token');
            await fetch(`http://localhost:5000/orders/${record.id}`, {
              method: 'PUT',
              headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
              },
              body: JSON.stringify({ status: statusInt })
            });
            fetchOrders();
          }}
        >
          <Select.Option value={1}>Pending</Select.Option>
          <Select.Option value={2}>In Progress</Select.Option>
          <Select.Option value={3}>Completed</Select.Option>
        </Select>
      );
    } },
  ];

  const filteredOrders = orders.filter(order => {
    const statusMatch = statusFilter ? order.status === statusFilter : true;
    const search = searchText.trim().toLowerCase();
    let userName = '';
    if (order.User && order.User.name) userName = order.User.name.toLowerCase();
    const idMatch = order.id && order.id.toString().includes(search);
    const userMatch = userName.includes(search);
    return statusMatch && (search === '' || idMatch || userMatch);
  });

  return (
    <div style={{ maxWidth: 1100, margin: '0 auto', padding: 32 }}>
      <Typography.Title level={2}>All Orders</Typography.Title>
      <div style={{ display: 'flex', gap: 16, marginBottom: 16, alignItems: 'center' }}>
        <Button onClick={fetchOrders}>Refresh</Button>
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
      <Table
        columns={columns}
        dataSource={filteredOrders}
        loading={loading}
        rowKey="id"
        pagination={{ pageSize: 15 }}
      />
    </div>
  );
}

export default AdminOrders;
