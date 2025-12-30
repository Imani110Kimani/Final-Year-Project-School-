import React, { useState, useEffect } from 'react';
import { Table, Typography, Button, Input, Modal, Select, message } from 'antd';

function AdminNotifications() {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [newNotif, setNewNotif] = useState({ message: '', type: 'email', recipients: 'all' });

  useEffect(() => {
    setLoading(true);
    fetch('http://localhost:5000/notifications', {
      headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
    })
      .then(res => res.json())
      .then(data => {
        setNotifications(data.notifications || []);
        setLoading(false);
      })
      .catch(() => {
        setNotifications([]);
        setLoading(false);
      });
  }, []);

  const handleSend = async () => {
    setLoading(true);
    try {
      const res = await fetch('http://localhost:5000/notifications', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify(newNotif)
      });
      if (res.ok) {
        message.success('Notification sent');
        setModalVisible(false);
        setNewNotif({ message: '', type: 'email', recipients: 'all' });
        // Refresh notifications
        const data = await res.json();
        setNotifications(notifications => [
          { ...newNotif, id: Date.now(), sentAt: new Date(), status: 'sent' },
          ...notifications
        ]);
      } else {
        message.error('Failed to send notification');
      }
    } catch (err) {
      message.error('Network error. Try again.');
    }
    setLoading(false);
  };

  const columns = [
    { title: 'ID', dataIndex: 'id', key: 'id' },
    { title: 'Type', dataIndex: 'type', key: 'type' },
    { title: 'Recipients', dataIndex: 'recipients', key: 'recipients' },
    { title: 'Message', dataIndex: 'message', key: 'message' },
    { title: 'Status', dataIndex: 'status', key: 'status' },
    { title: 'Sent At', dataIndex: 'sentAt', key: 'sentAt', render: val => val ? new Date(val).toLocaleString() : '' },
  ];

  return (
    <div style={{ maxWidth: 900, margin: '0 auto', padding: 32 }}>
      <Typography.Title level={2}>Notifications & Communication</Typography.Title>
      <Button type="primary" style={{ marginBottom: 16 }} onClick={() => setModalVisible(true)}>Send Notification</Button>
      <Table
        columns={columns}
        dataSource={notifications}
        loading={loading}
        rowKey="id"
        pagination={{ pageSize: 10 }}
      />
      <Modal
        title="Send Notification"
        open={modalVisible}
        onCancel={() => setModalVisible(false)}
        onOk={handleSend}
        okText="Send"
      >
        <Input.TextArea
          placeholder="Message"
          value={newNotif.message}
          onChange={e => setNewNotif(n => ({ ...n, message: e.target.value }))}
          rows={4}
          style={{ marginBottom: 12 }}
        />
        <Select
          value={newNotif.type}
          onChange={val => setNewNotif(n => ({ ...n, type: val }))}
          style={{ width: 180, marginBottom: 12 }}
        >
          <Select.Option value="email">Email</Select.Option>
        </Select>
        <Input
          placeholder="Recipients (comma-separated emails or 'all')"
          value={newNotif.recipients}
          onChange={e => setNewNotif(n => ({ ...n, recipients: e.target.value }))}
        />
      </Modal>
    </div>
  );
}

export default AdminNotifications;
