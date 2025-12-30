import React, { useEffect, useState } from 'react';
import { Form, Input, Button, Typography, message } from 'antd';
import { UserOutlined, MailOutlined, HomeOutlined, LockOutlined } from '@ant-design/icons';

const { Title } = Typography;

function Profile() {
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);
  const [user, setUser] = useState(null);

  useEffect(() => {
    // Fetch user info on mount
    const token = localStorage.getItem('token');
    if (token) {
      fetch('http://localhost:5000/auth/me', {
        headers: { 'Authorization': `Bearer ${token}` }
      })
        .then(res => res.json())
        .then(data => {
          if (data.user) {
            setUser(data.user);
            form.setFieldsValue({
              name: data.user.name,
              email: data.user.email,
              address: data.user.address || ''
            });
          }
        });
    }
  }, [form]);

  const onFinish = async (values) => {
    setLoading(true);
    const token = localStorage.getItem('token');
    try {
      const res = await fetch('http://localhost:5000/auth/profile', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(values)
      });
      const data = await res.json();
      if (res.ok) {
        message.success('Profile updated successfully!');
        setUser(data.user);
      } else {
        message.error(data.error || 'Update failed');
      }
    } catch (err) {
      message.error('Network error');
    }
    setLoading(false);
  };

  return (
    <div style={{
      maxWidth: 400,
      margin: 'auto',
      padding: 24,
      background: 'var(--card-bg)',
      borderRadius: 'var(--border-radius)',
      color: 'var(--text-color)'
    }}>
      <Title level={2} className="mb-md">My Profile</Title>
      <Form form={form} layout="vertical" onFinish={onFinish}>
        <Form.Item label="Name" name="name" rules={[{ required: true, message: 'Please enter your name' }]}> 
          <Input prefix={<UserOutlined />} placeholder="Name" />
        </Form.Item>
        <Form.Item label="Email" name="email" rules={[{ required: true, type: 'email', message: 'Please enter a valid email' }]}> 
          <Input prefix={<MailOutlined />} placeholder="Email" />
        </Form.Item>
        <Form.Item label="Address" name="address"> 
          <Input prefix={<HomeOutlined />} placeholder="Address" />
        </Form.Item>
        <Form.Item label="New Password" name="password"> 
          <Input.Password prefix={<LockOutlined />} placeholder="Leave blank to keep current password" />
        </Form.Item>
        <Form.Item>
          <Button type="primary" htmlType="submit" loading={loading}>Update Profile</Button>
        </Form.Item>
      </Form>
    </div>
  );
}

export default Profile;
