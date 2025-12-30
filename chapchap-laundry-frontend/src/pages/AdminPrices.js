import React, { useState, useEffect } from 'react';
import { Table, Typography, Button, Input, Modal, message } from 'antd';

function AdminPrices() {
  const [prices, setPrices] = useState([]);
  const [loading, setLoading] = useState(false);
  const [editingPrice, setEditingPrice] = useState(null);
  const [modalVisible, setModalVisible] = useState(false);
  const [newPrice, setNewPrice] = useState({ service: '', price: '' });

  useEffect(() => {
    setLoading(true);
    fetch('http://localhost:5000/prices')
      .then(res => res.json())
      .then(data => {
        setPrices(data.prices || []);
        setLoading(false);
      })
      .catch(() => {
        setPrices([]);
        setLoading(false);
      });
  }, []);

  const handleEdit = price => {
    setEditingPrice(price);
    setModalVisible(true);
    setNewPrice({ service: price.service, price: price.price });
  };

  const handleSave = async () => {
    setLoading(true);
    try {
      const res = await fetch('http://localhost:5000/prices', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newPrice)
      });
      const data = await res.json();
      if (res.ok && data.price) {
        setPrices(prices => prices.map(p => p.id === editingPrice.id ? data.price : p));
        message.success('Price updated');
        setModalVisible(false);
        setEditingPrice(null);
      } else {
        message.error('Failed to update price');
      }
    } catch (err) {
      message.error('Network error. Try again.');
    }
    setLoading(false);
  };

  const handleAdd = async () => {
    setLoading(true);
    try {
      const res = await fetch('http://localhost:5000/prices', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newPrice)
      });
      const data = await res.json();
      if (res.ok && data.price) {
        setPrices(prices => [...prices, data.price]);
        message.success('Price added');
        setModalVisible(false);
        setNewPrice({ service: '', price: '' });
      } else {
        message.error('Failed to add price');
      }
    } catch (err) {
      message.error('Network error. Try again.');
    }
    setLoading(false);
  };

  const handleDelete = async (id) => {
    setLoading(true);
    try {
      const res = await fetch(`http://localhost:5000/prices/${id}`, { method: 'DELETE' });
      if (res.ok) {
        setPrices(prices => prices.filter(p => p.id !== id));
        message.success('Price deleted');
      } else {
        message.error('Failed to delete price');
      }
    } catch (err) {
      message.error('Network error. Try again.');
    }
    setLoading(false);
  };

  const columns = [
    { title: 'ID', dataIndex: 'id', key: 'id' },
    { title: 'Service', dataIndex: 'service', key: 'service' },
    { title: 'Price', dataIndex: 'price', key: 'price' },
    { title: 'Actions', key: 'actions', render: (_, record) => (
      <>
        <Button size="small" onClick={() => handleEdit(record)} style={{ marginRight: 8 }}>Edit</Button>
        <Button danger size="small" onClick={() => handleDelete(record.id)}>Delete</Button>
      </>
    ) },
  ];

  return (
    <div style={{ maxWidth: 900, margin: '0 auto', padding: 32 }}>
      <Typography.Title level={2}>Price Management</Typography.Title>
      <Button type="primary" style={{ marginBottom: 16 }} onClick={() => { setModalVisible(true); setEditingPrice(null); setNewPrice({ service: '', price: '' }); }}>Add Price</Button>
      <Table
        columns={columns}
        dataSource={prices}
        loading={loading}
        rowKey="id"
        pagination={{ pageSize: 10 }}
      />
      <Modal
        title={editingPrice ? 'Edit Price' : 'Add Price'}
        open={modalVisible}
        onCancel={() => setModalVisible(false)}
        onOk={editingPrice ? handleSave : handleAdd}
        okText={editingPrice ? 'Save' : 'Add'}
      >
        <Input
          placeholder="Service"
          value={newPrice.service}
          onChange={e => setNewPrice(price => ({ ...price, service: e.target.value }))}
          style={{ marginBottom: 12 }}
          disabled={!!editingPrice}
        />
        <Input
          placeholder="Price"
          value={newPrice.price}
          onChange={e => setNewPrice(price => ({ ...price, price: e.target.value }))}
        />
      </Modal>
    </div>
  );
}

export default AdminPrices;
