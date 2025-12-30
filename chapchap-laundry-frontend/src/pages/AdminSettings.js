import React, { useState, useEffect } from 'react';
import { Table, Typography, Button, Input, Modal, message } from 'antd';

function AdminSettings() {
  const [settings, setSettings] = useState([]);
  const [loading, setLoading] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [editingSetting, setEditingSetting] = useState(null);
  const [newSetting, setNewSetting] = useState({ key: '', value: '' });

  useEffect(() => {
    setLoading(true);
    const token = localStorage.getItem('token');
    fetch('http://localhost:5000/settings', {
      headers: { 'Authorization': `Bearer ${token}` }
    })
      .then(res => res.json())
      .then(data => {
        setSettings(data.settings || []);
        setLoading(false);
      })
      .catch(() => {
        setSettings([]);
        setLoading(false);
      });
  }, []);

  const handleEdit = setting => {
    setEditingSetting(setting);
    setModalVisible(true);
    setNewSetting({ key: setting.key, value: setting.value });
  };

  const handleSave = async () => {
    setLoading(true);
    const token = localStorage.getItem('token');
    try {
      const res = await fetch('http://localhost:5000/settings', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(newSetting)
      });
      const data = await res.json();
      if (res.ok && data.setting) {
        setSettings(settings => settings.map(s => s.key === newSetting.key ? data.setting : s));
        message.success('Setting updated');
        setModalVisible(false);
        setEditingSetting(null);
      } else {
        message.error('Failed to update setting');
      }
    } catch (err) {
      message.error('Network error. Try again.');
    }
    setLoading(false);
  };

  const handleAdd = async () => {
    setLoading(true);
    const token = localStorage.getItem('token');
    try {
      const res = await fetch('http://localhost:5000/settings', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(newSetting)
      });
      const data = await res.json();
      if (res.ok && data.setting) {
        setSettings(settings => [...settings, data.setting]);
        message.success('Setting added');
        setModalVisible(false);
        setNewSetting({ key: '', value: '' });
      } else {
        message.error('Failed to add setting');
      }
    } catch (err) {
      message.error('Network error. Try again.');
    }
    setLoading(false);
  };

  const columns = [
    { title: 'Key', dataIndex: 'key', key: 'key' },
    { title: 'Value', dataIndex: 'value', key: 'value' },
    { title: 'Actions', key: 'actions', render: (_, record) => (
      <Button size="small" onClick={() => handleEdit(record)} style={{ marginRight: 8 }}>Edit</Button>
    ) },
  ];

  return (
    <div style={{ maxWidth: 900, margin: '0 auto', padding: 32 }}>
      <Typography.Title level={2}>Settings & Configuration</Typography.Title>
      <Button type="primary" style={{ marginBottom: 16 }} onClick={() => { setModalVisible(true); setEditingSetting(null); setNewSetting({ key: '', value: '' }); }}>Add Setting</Button>
      <Table
        columns={columns}
        dataSource={settings}
        loading={loading}
        rowKey="key"
        pagination={{ pageSize: 10 }}
      />
      <Modal
        title={editingSetting ? 'Edit Setting' : 'Add Setting'}
        open={modalVisible}
        onCancel={() => setModalVisible(false)}
        onOk={editingSetting ? handleSave : handleAdd}
        okText={editingSetting ? 'Save' : 'Add'}
      >
        <Input
          placeholder="Key"
          value={newSetting.key}
          onChange={e => setNewSetting(s => ({ ...s, key: e.target.value }))}
          style={{ marginBottom: 12 }}
          disabled={!!editingSetting}
        />
        <Input
          placeholder="Value"
          value={newSetting.value}
          onChange={e => setNewSetting(s => ({ ...s, value: e.target.value }))}
        />
      </Modal>
    </div>
  );
}

export default AdminSettings;
