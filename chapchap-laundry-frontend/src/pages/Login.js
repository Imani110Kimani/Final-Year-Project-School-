import React from 'react';
import { useAuth } from '../context/AuthContext';
import { Form, Input, Button, Typography } from 'antd';
import { UserOutlined, LockOutlined } from '@ant-design/icons';

const { Title } = Typography;

function Login() {
  const [showReset, setShowReset] = React.useState(false);
  const [resetEmail, setResetEmail] = React.useState('');
  const [resetMsg, setResetMsg] = React.useState('');

  const handleReset = async () => {
    setResetMsg('');
    if (!resetEmail) {
      setResetMsg('Please enter your email.');
      return;
    }
    const res = await fetch('http://localhost:5000/auth/reset-password', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: resetEmail })
    });
    const data = await res.json();
    if (res.ok) {
      setResetMsg('Password reset email sent!');
    } else {
      setResetMsg(data.error || 'Failed to send reset email.');
    }
  };
  const navigate = require('react-router-dom').useNavigate();
  const { setUser } = useAuth();

  const onFinish = async (values) => {
    try {
      const res = await fetch('http://localhost:5000/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(values)
      });
      const data = await res.json();
      if (res.ok && data.token && data.user) {
        localStorage.setItem('token', data.token);
        console.log('Login success, user object:', data.user);
        setUser(data.user); // Set user in context
        if (data.user.role === 'admin') {
          navigate('/admin');
        } else {
          navigate('/customer');
        }
      } else {
        alert(data.error || 'Login failed');
      }
    } catch (err) {
      alert('Network error');
    }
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
      <Title level={2} className="mb-md">Login</Title>
      {!showReset ? (
        <>
          <Form layout="vertical" onFinish={onFinish}>
            <Form.Item label="Email" name="email" rules={[{ required: true, type: 'email', message: 'Please enter a valid email' }]}> 
              <Input prefix={<UserOutlined />} placeholder="Email" />
            </Form.Item>
            <Form.Item label="Password" name="password" rules={[{ required: true, message: 'Please enter your password' }]}> 
              <Input.Password prefix={<LockOutlined />} placeholder="Password" />
            </Form.Item>
            <Form.Item>
              <Button type="primary" htmlType="submit">Login</Button>
            </Form.Item>
          </Form>
          <div style={{ marginTop: 8, textAlign: 'center' }}>
            <a style={{ color: '#1890ff', cursor: 'pointer' }} onClick={() => setShowReset(true)}>Forgot Password?</a>
          </div>
        </>
      ) : (
        <>
          <Form layout="vertical" onFinish={handleReset}>
            <Form.Item label="Enter your email" required>
              <Input value={resetEmail} onChange={e => setResetEmail(e.target.value)} placeholder="Email" />
            </Form.Item>
            <Form.Item>
              <Button type="primary" htmlType="submit">Send Reset Link</Button>
              <Button style={{ marginLeft: 8 }} onClick={() => setShowReset(false)}>Back to Login</Button>
            </Form.Item>
          </Form>
          {resetMsg && <div style={{ color: resetMsg.includes('sent') ? 'green' : 'red', marginTop: 8 }}>{resetMsg}</div>}
        </>
      )}
      <div className="mb-sm" style={{ marginTop: 16, textAlign: 'center' }}>
        <span>Don't have an account? </span>
        <a href="/register">Register</a>
      </div>
    </div>
  );
}

export default Login;
