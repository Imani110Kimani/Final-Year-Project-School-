import React, { useState } from 'react';
import { Form, Input, Button, Typography } from 'antd';
import { useSearchParams } from 'react-router-dom';

const { Title } = Typography;

function ResetPassword() {
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [msg, setMsg] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async () => {
    setMsg('');
    if (!password || !confirm) {
      setMsg('All fields required.');
      return;
    }
    if (password !== confirm) {
      setMsg('Passwords do not match.');
      return;
    }
    setLoading(true);
    let data = {};
    let isJson = false;
    try {
      const res = await fetch('http://localhost:5000/auth/reset-password/confirm', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token, password })
      });
      const contentType = res.headers.get('content-type');
      isJson = contentType && contentType.includes('application/json');
      if (isJson) {
        data = await res.json();
      }
      setLoading(false);
      if (res.ok) {
        setMsg('Password reset successful! You can now log in.');
      } else {
        setMsg((isJson ? data.error : 'Server error. Please try again.') || 'Failed to reset password.');
      }
    } catch (err) {
      setLoading(false);
      setMsg('Network or server error.');
    }
  };

  return (
    <div style={{ maxWidth: 400, margin: 'auto', padding: 24, background: '#fff', borderRadius: 8 }}>
      <Title level={3}>Reset Password</Title>
      <Form layout="vertical" onFinish={handleSubmit}>
        <Form.Item label="New Password" required>
          <Input.Password value={password} onChange={e => setPassword(e.target.value)} placeholder="New password" />
        </Form.Item>
        <Form.Item label="Confirm Password" required>
          <Input.Password value={confirm} onChange={e => setConfirm(e.target.value)} placeholder="Confirm password" />
        </Form.Item>
        <Form.Item>
          <Button type="primary" htmlType="submit" loading={loading}>Reset Password</Button>
        </Form.Item>
      </Form>
      {msg && <div style={{ color: msg.includes('successful') ? 'green' : 'red', marginTop: 8 }}>{msg}</div>}
    </div>
  );
}

export default ResetPassword;
