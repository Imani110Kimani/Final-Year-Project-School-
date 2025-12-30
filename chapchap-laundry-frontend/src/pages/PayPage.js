import React, { useState } from 'react';
import { useLocation } from 'react-router-dom';
import { Input, Button, Form, Typography, message, Card } from 'antd';

function useQuery() {
  return new URLSearchParams(useLocation().search);
}

const PayPage = () => {
  const query = useQuery();
  const orderId = query.get('orderId');
  const [loading, setLoading] = useState(false);
  const [form] = Form.useForm();

  const handleFinish = async (values) => {
    setLoading(true);
    try {
      // Convert phone to 2547XXXXXXXX format
      let phone = values.phone.trim();
      if (phone.startsWith('0')) {
        phone = '254' + phone.slice(1);
      } else if (phone.startsWith('+254')) {
        phone = phone.replace('+', '');
      }
      // Only allow numbers
      phone = phone.replace(/[^0-9]/g, '');
      const res = await fetch('http://localhost:5000/payments/mpesa', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ orderId, phone })
      });
      const data = await res.json();
      if (res.ok) {
        message.success('Payment initiated. Please check your phone for the M-Pesa prompt.');
      } else {
        message.error(data.error || 'Payment failed.');
      }
    } catch (err) {
      message.error('Network error. Try again.');
    }
    setLoading(false);
  };

  return (
    <div style={{ maxWidth: 400, margin: '40px auto', padding: 24 }}>
      <Card>
        <Typography.Title level={3}>Pay for Order #{orderId}</Typography.Title>
        <Form form={form} layout="vertical" onFinish={handleFinish}>
          <Form.Item label="Safaricom Phone Number" name="phone" rules={[{ required: true, message: 'Enter your Safaricom number' }]}> 
            <Input placeholder="e.g. 07XXXXXXXX" maxLength={12} />
          </Form.Item>
          <Form.Item>
            <Button type="primary" htmlType="submit" loading={loading} block>Pay Now</Button>
          </Form.Item>
        </Form>
      </Card>
    </div>
  );
};

export default PayPage;
