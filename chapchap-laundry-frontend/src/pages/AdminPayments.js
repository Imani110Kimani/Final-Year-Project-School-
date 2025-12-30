import React, { useState, useEffect } from 'react';
import { Table, Typography, Tag, Input, Select, Button } from 'antd';

function AdminPayments() {
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(false);
  const [statusFilter, setStatusFilter] = useState('');
  const [searchText, setSearchText] = useState('');

  useEffect(() => {
    setLoading(true);
    // Placeholder: Replace with real API call when backend is ready
    fetch('http://localhost:5000/payments')
      .then(res => res.json())
      .then(data => {
        setPayments(data.payments || []);
        setLoading(false);
      })
      .catch(() => {
        setPayments([]);
        setLoading(false);
      });
  }, []);

  // Filter and search logic
  const filteredPayments = payments.filter(payment => {
    const statusMatch = statusFilter ? payment.status === statusFilter : true;
    const search = searchText.trim().toLowerCase();
    const userMatch = payment.userEmail?.toLowerCase().includes(search);
    const orderMatch = payment.orderId?.toString().includes(search);
    return statusMatch && (search === '' || userMatch || orderMatch);
  });

  const columns = [
    { title: 'ID', dataIndex: 'id', key: 'id' },
    { title: 'Order', dataIndex: 'orderId', key: 'orderId' },
    { title: 'User', dataIndex: 'userEmail', key: 'userEmail' },
    { title: 'Amount', dataIndex: 'amount', key: 'amount', render: amt => `Ksh ${amt}` },
    { title: 'Date', dataIndex: 'date', key: 'date' },
    { title: 'Status', dataIndex: 'status', key: 'status', render: status => <Tag color={status === 'Successful' ? 'green' : status === 'Pending' ? 'orange' : 'red'}>{status}</Tag> },
    { title: 'Mpesa Receipt', dataIndex: 'mpesaReceipt', key: 'mpesaReceipt' },
  ];

  return (
    <div style={{ maxWidth: 1100, margin: '0 auto', padding: 32 }}>
      <Typography.Title level={2}>Payment Transactions</Typography.Title>
      <div style={{ display: 'flex', gap: 16, marginBottom: 16 }}>
        <Select
          placeholder="Filter by Status"
          value={statusFilter || undefined}
          onChange={val => setStatusFilter(val)}
          allowClear
          style={{ width: 180 }}
        >
          <Select.Option value="Successful">Successful</Select.Option>
          <Select.Option value="Pending">Pending</Select.Option>
          <Select.Option value="Failed">Failed</Select.Option>
        </Select>
        <Input.Search
          placeholder="Search by User or Order ID"
          value={searchText}
          onChange={e => setSearchText(e.target.value)}
          style={{ width: 240 }}
          allowClear
        />
        <Button type="default" disabled>Export (Coming Soon)</Button>
      </div>
      <Table
        columns={columns}
        dataSource={filteredPayments}
        loading={loading}
        rowKey="id"
        pagination={{ pageSize: 10 }}
      />
    </div>
  );
}

export default AdminPayments;
