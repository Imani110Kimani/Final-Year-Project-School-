import React, { useState, useEffect } from 'react';
import { Table, Typography, Button, Tag, Select } from 'antd';

function AdminChatbot() {
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(false);
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    setLoading(true);
    const token = localStorage.getItem('token');
    fetch(`http://localhost:5000/chatbotHistory${filter === 'unresolved' ? '?unresolved=true' : ''}`, {
      headers: { 'Authorization': `Bearer ${token}` }
    })
      .then(res => res.json())
      .then(data => {
        setMessages(data.messages || []);
        setLoading(false);
      })
      .catch(() => {
        setMessages([]);
        setLoading(false);
      });
  }, [filter]);

  const handleResolve = async (id) => {
    setLoading(true);
    const token = localStorage.getItem('token');
    await fetch(`http://localhost:5000/chatbotHistory/${id}/resolve`, {
      method: 'PUT',
      headers: { 'Authorization': `Bearer ${token}` }
    });
    setMessages(msgs => msgs.map(m => m.id === id ? { ...m, resolved: true } : m));
    setLoading(false);
  };

  const columns = [
    { title: 'ID', dataIndex: 'id', key: 'id' },
    { title: 'User', dataIndex: ['User', 'email'], key: 'user', render: (email, record) => email || record.User?.name || 'N/A' },
    { title: 'Sender', dataIndex: 'sender', key: 'sender', render: s => <Tag color={s === 'user' ? 'blue' : 'green'}>{s}</Tag> },
    { title: 'Message', dataIndex: 'message', key: 'message' },
    { title: 'Created At', dataIndex: 'createdAt', key: 'createdAt', render: val => val ? new Date(val).toLocaleString() : '' },
    { title: 'Resolved', dataIndex: 'resolved', key: 'resolved', render: (val, record) => val ? <Tag color="green">Yes</Tag> : <Button size="small" onClick={() => handleResolve(record.id)}>Mark Resolved</Button> },
  ];

  return (
    <div style={{ maxWidth: 1100, margin: '0 auto', padding: 32 }}>
      <Typography.Title level={2}>Chatbot & Support</Typography.Title>
      <Select
        value={filter}
        onChange={setFilter}
        style={{ width: 200, marginBottom: 16 }}
      >
        <Select.Option value="all">All Messages</Select.Option>
        <Select.Option value="unresolved">Unresolved Only</Select.Option>
      </Select>
      <Table
        columns={columns}
        dataSource={messages}
        loading={loading}
        rowKey="id"
        pagination={{ pageSize: 10 }}
      />
    </div>
  );
}

export default AdminChatbot;
