import React, { useState, useEffect } from 'react';
import { Table, Typography, Button, message, Select } from 'antd';

function AdminUsers() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [deleting, setDeleting] = useState({});

  useEffect(() => {
    setLoading(true);
    const token = localStorage.getItem('token');
    fetch('http://localhost:5000/auth/users', {
      headers: { 'Authorization': `Bearer ${token}` }
    })
      .then(res => res.json())
      .then(data => {
        setUsers(data.users || []);
        setLoading(false);
      })
      .catch(() => {
        setUsers([]);
        setLoading(false);
      });
  }, []);

  const handleDelete = async userId => {
    setDeleting(prev => ({ ...prev, [userId]: true }));
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`http://localhost:5000/auth/users/${userId}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });
      if (res.ok) {
        setUsers(users => users.filter(u => u.id !== userId));
        message.success('User deleted');
      } else {
        message.error('Failed to delete user');
      }
    } catch (err) {
      message.error('Network error. Try again.');
    }
    setDeleting(prev => ({ ...prev, [userId]: false }));
  };

  const [roleUpdating, setRoleUpdating] = useState({});
  const roleOptions = ['admin', 'customer'];

  const handleRoleChange = async (userId, newRole) => {
    setRoleUpdating(prev => ({ ...prev, [userId]: true }));
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`http://localhost:5000/auth/users/${userId}/role`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify({ role: newRole })
      });
      const data = await res.json();
      if (res.ok) {
        setUsers(users => users.map(u => u.id === userId ? { ...u, role: newRole } : u));
        message.success('User role updated');
      } else {
        message.error(data.error || 'Failed to update role');
      }
    } catch (err) {
      message.error('Network error. Try again.');
    }
    setRoleUpdating(prev => ({ ...prev, [userId]: false }));
  };

  const columns = [
    { title: 'ID', dataIndex: 'id', key: 'id' },
    { title: 'Name', dataIndex: 'name', key: 'name' },
    { title: 'Email', dataIndex: 'email', key: 'email' },
    { title: 'Phone', dataIndex: 'phone', key: 'phone' },
    { title: 'Role', dataIndex: 'role', key: 'role', render: (role, record) => (
      <Select
        value={role}
        style={{ width: 120 }}
        onChange={newRole => handleRoleChange(record.id, newRole)}
        disabled={roleUpdating[record.id]}
      >
        {roleOptions.map(opt => <Select.Option key={opt} value={opt}>{opt}</Select.Option>)}
      </Select>
    ) },
    { title: 'Actions', key: 'actions', render: (_, record) => (
      <Button danger size="small" loading={deleting[record.id]} onClick={() => handleDelete(record.id)}>
        Delete
      </Button>
    ) },
  ];

  return (
    <div style={{ maxWidth: 900, margin: '0 auto', padding: 32 }}>
      <Typography.Title level={2}>User Management</Typography.Title>
      <Table
        columns={columns}
        dataSource={users}
        loading={loading}
        rowKey="id"
        pagination={{ pageSize: 10 }}
      />
    </div>
  );
}

export default AdminUsers;
