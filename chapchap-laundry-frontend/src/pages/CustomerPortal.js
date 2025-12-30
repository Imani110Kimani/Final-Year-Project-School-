import React, { useState, useEffect, useRef } from 'react';
import { Layout, Menu, Typography, Button, Form, Input, Select, DatePicker, Table, Tag, message, Steps, Modal } from 'antd';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { UserOutlined, ShoppingCartOutlined, ProfileOutlined, CreditCardOutlined } from '@ant-design/icons';
import Chatbot from './Chatbot';
const { Sider, Header, Content } = Layout;


function CustomerPortal() {
  // Main hooks and state declarations (all at the top)
  const [orderForm] = Form.useForm();
  const [selectedKey, setSelectedKey] = useState('dashboard');
  const { user } = useAuth();
  const navigate = useNavigate();

  // Payment history state for completed orders
  const [paymentHistory, setPaymentHistory] = useState([]);
  const [loadingPayments, setLoadingPayments] = useState(false);
  const [paymentsError, setPaymentsError] = useState('');

  // Points system (demo: stored in localStorage)
  const [points, setPoints] = useState(() => {
    const saved = localStorage.getItem('cc_points');
    return saved ? parseInt(saved, 10) : 0;
  });
  const pointsGoal = 100;
  // Award points for demo actions
  const awardPoints = (amount) => {
    setPoints(prev => {
      const newPoints = prev + amount;
      localStorage.setItem('cc_points', newPoints);
      return newPoints;
    });
  };

  // Scratch card game state
  const [showScratch, setShowScratch] = useState(false);
  const [scratchRevealed, setScratchRevealed] = useState(false);
  const [scratchReward, setScratchReward] = useState(0);
  const [scratchUsed, setScratchUsed] = useState(() => {
    const last = localStorage.getItem('cc_scratch_last');
    if (!last) return false;
    const today = new Date().toDateString();
    return last === today;
  });
  const scratchCanvasRef = useRef(null);

  // Ref for file input
  const fileInputRef = React.useRef(null);

  // Profile and orders state
  const [profilePic, setProfilePic] = useState('');
  const [uploadingPic, setUploadingPic] = useState(false);
  const [orders, setOrders] = useState([]);
  const [loadingOrders, setLoadingOrders] = useState(false);
  const [ordersError, setOrdersError] = useState('');
  const [editing, setEditing] = useState(false);
  const [profileForm, setProfileForm] = useState({ name: '', email: '', phone: '' });
  const [profileError, setProfileError] = useState('');
  const [showPasswordForm, setShowPasswordForm] = useState(false);
  const [passwordForm, setPasswordForm] = useState({ current: '', new: '', confirm: '' });
  const [passwordMsg, setPasswordMsg] = useState('');
  const [orderModal, setOrderModal] = useState({ visible: false, order: null });

  // Fetch payment history for completed orders
  useEffect(() => {
    if (selectedKey === 'payments' && user) {
      setLoadingPayments(true);
      setPaymentsError('');
      const token = localStorage.getItem('token');
      fetch(`http://localhost:5000/payments/user/${user.id}`,
        { headers: { 'Authorization': `Bearer ${token}` } })
        .then(res => {
          if (!res.ok) throw new Error('Failed to fetch payments');
          return res.json();
        })
        .then(data => {
          // Only show completed payments
          setPaymentHistory((data.payments || []).filter(p => p.status === 'Completed'));
          setLoadingPayments(false);
        })
        .catch(() => {
          setPaymentHistory([]);
          setPaymentsError('Could not load payment history. Please try again.');
          setLoadingPayments(false);
        });
    }
  }, [selectedKey, user]);

  // Handle scratch logic
  useEffect(() => {
    if (!showScratch || scratchUsed) return;
    const canvas = scratchCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    ctx.globalCompositeOperation = 'source-over';
    ctx.fillStyle = '#bfc9d1';
    ctx.fillRect(0, 0, 260, 100);
    ctx.globalCompositeOperation = 'destination-out';
    let scratched = 0;
    function scratch(e) {
      const rect = canvas.getBoundingClientRect();
      const x = (e.touches ? e.touches[0].clientX : e.clientX) - rect.left;
      const y = (e.touches ? e.touches[0].clientY : e.clientY) - rect.top;
      ctx.beginPath();
      ctx.arc(x, y, 18, 0, 2 * Math.PI);
      ctx.fill();
      scratched++;
      if (scratched > 30 && !scratchRevealed) {
        setScratchRevealed(true);
        setScratchUsed(true);
        localStorage.setItem('cc_scratch_last', new Date().toDateString());
        // Award random points (10-50)
        const reward = Math.floor(Math.random() * 41) + 10;
        setScratchReward(reward);
        setTimeout(() => awardPoints(reward), 800);
      }
    }
    canvas.addEventListener('mousemove', scratch);
    canvas.addEventListener('touchmove', scratch);
    return () => {
      canvas.removeEventListener('mousemove', scratch);
      canvas.removeEventListener('touchmove', scratch);
    };
    // eslint-disable-next-line
  }, [showScratch, scratchRevealed, scratchUsed]);

  // Profile picture upload handler
  const handlePicChange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setUploadingPic(true);
    const formData = new FormData();
    formData.append('profilePic', file);
    const token = localStorage.getItem('token');
    const res = await fetch('http://localhost:5000/profile-pic', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`
      },
      body: formData
    });
    const data = await res.json();
    setUploadingPic(false);
    if (res.ok && data.url) {
      // Ensure full URL and cache-busting
      let url = data.url;
      if (url.startsWith('/')) {
        url = 'http://localhost:5000' + url;
      }
      url += '?t=' + Date.now();
      setProfilePic(url);
    } else {
      alert(data.error || 'Failed to upload profile picture');
    }
  };

  // Password change handlers
  const handlePasswordChange = e => setPasswordForm({ ...passwordForm, [e.target.name]: e.target.value });
  const handlePasswordSubmit = async () => {
    setPasswordMsg('');
    if (!passwordForm.current || !passwordForm.new || !passwordForm.confirm) {
      setPasswordMsg('All fields are required.');
      return;
    }
    if (passwordForm.new !== passwordForm.confirm) {
      setPasswordMsg('New passwords do not match.');
      return;
    }
    const token = localStorage.getItem('token');
    const res = await fetch('http://localhost:5000/auth/profile', {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`,
      },
      body: JSON.stringify({ password: passwordForm.new, current: passwordForm.current })
    });
    if (res.ok) {
      setPasswordMsg('Password updated successfully!');
      setShowPasswordForm(false);
      setPasswordForm({ current: '', new: '', confirm: '' });
    } else {
      const data = await res.json();
      setPasswordMsg(data.error || 'Failed to update password.');
    }
  };
  useEffect(() => {
    if (selectedKey === 'orders' && user) {
      setLoadingOrders(true);
      setOrdersError('');
      const token = localStorage.getItem('token');
      fetch(`http://localhost:5000/orders/user/${user.id}`, {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      })
        .then(res => {
          if (!res.ok) throw new Error('Failed to fetch orders');
          return res.json();
        })
        .then(data => {
          setOrders(data.orders || []);
          setLoadingOrders(false);
        })
        .catch((err) => {
          setOrders([]);
          setOrdersError('Could not load orders. Please try again.');
          setLoadingOrders(false);
        });
    }
  }, [selectedKey, user]);

  function renderContent() {
    if (selectedKey === 'dashboard') {
      // Calculate real dashboard values
      const totalOrders = orders.length;
      const pendingPickups = orders.filter(o => (o.statusString || o.status) === 'Pending').length;
      // Use amountPaid or total, fallback to 0 if not present
      const totalPaid = orders
        .filter(o => (o.statusString || o.status) === 'Completed' && (o.amountPaid || o.total))
        .reduce((sum, o) => sum + (o.amountPaid || o.total || 0), 0);
      return (
        <>
          <Typography.Title level={2} style={{ color: 'var(--primary-accent, #223354)' }}>Welcome to ChapChap Laundry</Typography.Title>
          <Typography.Paragraph style={{ fontSize: 17, color: '#555' }}>
            Manage your laundry orders, schedule pickups, check prices, and track your laundry status all in one place.
          </Typography.Paragraph>
          <div style={{ display: 'flex', gap: 24, marginTop: 32, marginBottom: 32, flexWrap: 'wrap' }}>
            <div className="dashboard-card dashboard-animate-in" style={{ flex: 1, minWidth: 220 }}>
              <div className="stat-label">Orders</div>
              <div className="stat-value">{totalOrders}</div>
              <div className="stat-desc">Total Orders</div>
            </div>
            <div className="dashboard-card dashboard-animate-in" style={{ flex: 1, minWidth: 220, background: 'var(--pending-bg, #fffbe6)' }}>
              <div className="stat-label" style={{ color: '#faad14' }}>Pending Pickups</div>
              <div className="stat-value" style={{ color: '#faad14' }}>{pendingPickups}</div>
              <div className="stat-desc">Awaiting Pickup</div>
            </div>
            <div className="dashboard-card dashboard-animate-in" style={{ flex: 1, minWidth: 220, background: 'var(--paid-bg, #f6ffed)' }}>
              <div className="stat-label" style={{ color: '#52c41a' }}>Payments</div>
              <div className="stat-value" style={{ color: '#52c41a' }}>KES {totalPaid.toLocaleString()}</div>
              <div className="stat-desc">Total Paid</div>
            </div>
            <div className="dashboard-card dashboard-animate-in" style={{ flex: 1, minWidth: 220, background: '#e6f7ff', position: 'relative' }}>
              <div className="stat-label" style={{ color: '#2DE2C5' }}>Points</div>
              <div className="stat-value" style={{ color: '#2DE2C5' }}>{points}</div>
              <div className="stat-desc">Earn points for actions!</div>
              <div style={{ marginTop: 12 }}>
                <div style={{ background: '#d9f7fa', borderRadius: 8, height: 16, width: '100%', overflow: 'hidden', boxShadow: '0 1px 4px rgba(34,51,84,0.06)' }}>
                  <div style={{ width: `${Math.min(100, (points/pointsGoal)*100)}%`, height: '100%', background: 'linear-gradient(90deg, #2DE2C5 60%, #223354 100%)', borderRadius: 8, transition: 'width 0.4s' }}></div>
                </div>
                <div style={{ fontSize: 13, color: '#888', marginTop: 4 }}>{points} / {pointsGoal} points</div>
              </div>
              <Button size="small" style={{ marginTop: 10 }} onClick={() => setShowScratch(true)} disabled={scratchUsed}>
                {scratchUsed ? 'Come back tomorrow!' : 'Scratch Card: Win Points!'}
              </Button>
            </div>
          </div>
        </>
      );
    }
    if (selectedKey === 'orders') {
      const statusSteps = ['Pending', 'In Progress', 'Completed'];
      const columns = [
        { title: 'Order ID', dataIndex: 'id', key: 'id' },
        { title: 'Service', dataIndex: 'service', key: 'service' },
        { title: 'Type', dataIndex: 'type', key: 'type' },
        { title: 'Date', dataIndex: 'date', key: 'date', render: date => date ? new Date(date).toLocaleDateString() : '' },
        { title: 'Time', dataIndex: 'time', key: 'time' },
        { title: 'Location', dataIndex: 'location', key: 'location' },
        { title: 'Status', dataIndex: 'status', key: 'status', render: (status, record) => {
          const displayStatus = record.statusString || status;
          return (
            <span>
              <Tag color={displayStatus === 'Completed' ? 'green' : displayStatus === 'In Progress' ? 'blue' : 'orange'}>{displayStatus}</Tag>
              <Button size="small" style={{ marginLeft: 8 }} onClick={() => setOrderModal({ visible: true, order: record })}>Track</Button>
            </span>
          );
        } },
      ];

      // Handler for scheduling pickup
      const handleSchedulePickup = async (values) => {
        if (!user) {
          message.error('You must be logged in to schedule a pickup.');
          return;
        }
        try {
          const token = localStorage.getItem('token');
          const res = await fetch('http://localhost:5000/orders', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'Authorization': `Bearer ${token}`,
            },
            body: JSON.stringify({
              ...values,
              date: values.date ? values.date.format('YYYY-MM-DD') : undefined,
              userId: user.id,
            })
          });
          if (!res.ok) {
            const data = await res.json();
            throw new Error(data.error || 'Failed to schedule pickup');
          }
          message.success('Pickup scheduled successfully!');
          orderForm.resetFields();
          // Refresh orders list
          setLoadingOrders(true);
          setOrdersError('');
          const ordersRes = await fetch(`http://localhost:5000/orders/user/${user.id}`, {
            headers: { 'Authorization': `Bearer ${token}` },
          });
          const ordersData = await ordersRes.json();
          setOrders(ordersData.orders || []);
          setLoadingOrders(false);
        } catch (err) {
          message.error(err.message || 'Failed to schedule pickup');
        }
      };

      return (
        <>
          <Form
            form={orderForm}
            className="modern-form"
            style={{ marginBottom: 32, background: '#fff', padding: 32, borderRadius: 14, boxShadow: '0 4px 16px rgba(34,51,84,0.07)' }}
            onFinish={handleSchedulePickup}
          >
            <Form.Item label="Service" name="service" rules={[{ required: true, message: 'Please select a service' }]}> 
              <Select placeholder="Select service">
                <Select.Option value="Wash & Fold">Wash & Fold</Select.Option>
                <Select.Option value="Dry Cleaning">Dry Cleaning</Select.Option>
                <Select.Option value="Ironing">Ironing</Select.Option>
                <Select.Option value="Room Service">Room Service</Select.Option>
              </Select>
            </Form.Item>
            <Form.Item label="Type" name="type" rules={[{ required: true, message: 'Please select type' }]}> 
              <Select placeholder="Select type">
                <Select.Option value="Clothes">Clothes</Select.Option>
                <Select.Option value="Bedding">Bedding</Select.Option>
                <Select.Option value="Shoes">Shoes</Select.Option>
                <Select.Option value="Other">Other</Select.Option>
              </Select>
            </Form.Item>
            <Form.Item label="Date" name="date" rules={[{ required: true, message: 'Please select a date' }]}> 
              <DatePicker style={{ width: '100%' }} />
            </Form.Item>
            <Form.Item label="Time" name="time" rules={[{ required: true, message: 'Please select time' }]}> 
              <Select placeholder="Select time">
                <Select.Option value="08:00 AM">08:00 AM</Select.Option>
                <Select.Option value="10:00 AM">10:00 AM</Select.Option>
                <Select.Option value="12:00 PM">12:00 PM</Select.Option>
                <Select.Option value="02:00 PM">02:00 PM</Select.Option>
                <Select.Option value="04:00 PM">04:00 PM</Select.Option>
                <Select.Option value="06:00 PM">06:00 PM</Select.Option>
              </Select>
            </Form.Item>
            <Form.Item label="Location" name="location" rules={[{ required: true, message: 'Please select location' }]}> 
              <Select placeholder="Select location">
                <Select.Option value="Chiromo Hostels">Chiromo Hostels</Select.Option>
                <Select.Option value="Qwetu Residence">Qwetu Residence</Select.Option>
                <Select.Option value="Qejani Residence">Qejani Residence</Select.Option>
                <Select.Option value="Other">Other</Select.Option>
              </Select>
            </Form.Item>
            <Form.Item>
              <Button type="primary" htmlType="submit">Schedule Pickup</Button>
            </Form.Item>
          </Form>
          {ordersError && <div style={{ color: 'red', marginBottom: 12 }}>{ordersError}</div>}
          <Typography.Title level={4}>Your Orders</Typography.Title>
          <Table
            columns={columns}
            dataSource={orders}
            loading={loadingOrders}
            rowKey="id"
            pagination={{ pageSize: 5 }}
            className="modern-table"
            style={{ background: '#fff', borderRadius: 14, boxShadow: '0 4px 16px rgba(34,51,84,0.07)' }}
          />
          <Modal
            title={orderModal.order ? `Order #${orderModal.order.id} Tracking` : 'Order Tracking'}
            open={orderModal.visible}
            onCancel={() => setOrderModal({ visible: false, order: null })}
            footer={null}
          >
            {orderModal.order && (
              <div>
                <Steps
                  direction="vertical"
                  size="small"
                  current={statusSteps.indexOf(orderModal.order.statusString || orderModal.order.status)}
                  items={statusSteps.map((step, idx) => ({
                    title: step,
                    description: idx === statusSteps.indexOf(orderModal.order.statusString || orderModal.order.status) ? 'Current status' : '',
                  }))}
                />
                <div style={{ marginTop: 24 }}>
                  <div><strong>Service:</strong> {orderModal.order.service}</div>
                  <div><strong>Type:</strong> {orderModal.order.type}</div>
                  <div><strong>Date:</strong> {orderModal.order.date ? new Date(orderModal.order.date).toLocaleDateString() : ''}</div>
                  <div><strong>Time:</strong> {orderModal.order.time}</div>
                  <div><strong>Location:</strong> {orderModal.order.location}</div>
                </div>
              </div>
            )}
          </Modal>
        </>
      );
    }
    // Chatbot route
    if (selectedKey === 'chatbot') {
      return (
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', padding: 32 }}>
          <Typography.Title level={4} style={{ color: '#2DE2C5', marginBottom: 24 }}>Chatbot</Typography.Title>
          <Chatbot />
        </div>
      );
    }
    // Remove duplicate useEffect logic and close the renderContent function properly
    if (selectedKey === 'profile') {
      // Sync profileForm with user when switching to profile tab or user changes

      const handleEdit = () => setEditing(true);
      const handleCancel = () => setEditing(false);
      const handleChange = e => setProfileForm({ ...profileForm, [e.target.name]: e.target.value });
      const handleSave = async () => {
        setProfileError('');
        const token = localStorage.getItem('token');
        const res = await fetch('http://localhost:5000/auth/profile', {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`,
          },
          body: JSON.stringify(profileForm)
        });
        if (res.ok) {
          setEditing(false);
          // Optionally update context
          if (typeof user === 'object') {
            Object.assign(user, profileForm);
          }
        } else {
          setProfileError('Failed to update profile');
          message.error('Failed to update profile');
        }
      };

      if (!user) {
        return (
          <div style={{ color: '#888', fontSize: 16, padding: 32, background: '#fff', borderRadius: 8, maxWidth: 500, margin: '0 auto', textAlign: 'center' }}>
            <Typography.Title level={4} style={{ color: '#1890ff' }}>Profile</Typography.Title>
            <div>User information not available. Please log in again.</div>
          </div>
        );
      }
      return (
        <div style={{ color: '#888', fontSize: 16, padding: 32, background: '#fff', borderRadius: 8, maxWidth: 500, margin: '0 auto' }}>
          <Typography.Title level={4} style={{ color: '#1890ff' }}>Profile</Typography.Title>
          <div style={{ textAlign: 'center', marginBottom: 24 }}>
            <img
              src={profilePic || ('https://ui-avatars.com/api/?name=' + (user.name || user.username || 'User'))}
              alt="Profile"
              style={{ width: 100, height: 100, borderRadius: '50%', objectFit: 'cover', border: '2px solid #1890ff', background: '#f5f7fa' }}
            />
            <div style={{ marginTop: 12 }}>
              <input
                type="file"
                accept="image/*"
                onChange={handlePicChange}
                style={{ display: 'none' }}
                ref={fileInputRef}
              />
              <Button
                loading={uploadingPic}
                type="default"
                size="small"
                onClick={() => fileInputRef.current && fileInputRef.current.click()}
              >
                {uploadingPic ? 'Uploading...' : 'Change Picture'}
              </Button>
            </div>
          </div>
          {profileError && <div style={{ color: 'red', marginBottom: 12 }}>{profileError}</div>}
          {editing ? (
            <>
              <div style={{ marginBottom: 16 }}>
                <label><strong>Name:</strong></label>
                <input name="name" value={profileForm.name} onChange={handleChange} style={{ width: '100%', padding: 8, marginTop: 4 }} />
              </div>
              <div style={{ marginBottom: 16 }}>
                <label><strong>Email:</strong></label>
                <input name="email" value={profileForm.email} onChange={handleChange} style={{ width: '100%', padding: 8, marginTop: 4 }} />
              </div>
              <div style={{ marginBottom: 16 }}>
                <label><strong>Phone:</strong></label>
                <input name="phone" value={profileForm.phone} onChange={handleChange} style={{ width: '100%', padding: 8, marginTop: 4 }} />
              </div>
              <Button type="primary" onClick={handleSave} style={{ marginRight: 8 }}>Save</Button>
              <Button onClick={handleCancel}>Cancel</Button>
            </>
          ) : (
            <>
              <div><strong>Name:</strong> {user.name || user.username || 'N/A'}</div>
              <div><strong>Email:</strong> {user.email || 'N/A'}</div>
              <div><strong>Phone:</strong> {user.phone || 'N/A'}</div>
              <Button style={{ marginTop: 16 }} onClick={handleEdit}>Edit Profile</Button>
              <Button style={{ marginLeft: 8 }} onClick={() => setShowPasswordForm(!showPasswordForm)}>
                {showPasswordForm ? 'Cancel Password Change' : 'Change Password'}
              </Button>
              {showPasswordForm && (
                <div style={{ marginTop: 24, background: '#f5f7fa', padding: 16, borderRadius: 8 }}>
                  <Typography.Title level={5} style={{ color: '#1890ff' }}>Change Password</Typography.Title>
                  <div style={{ marginBottom: 12 }}>
                    <label>Current Password:</label>
                    <input type="password" name="current" value={passwordForm.current} onChange={handlePasswordChange} style={{ width: '100%', padding: 8, marginTop: 4 }} />
                  </div>
                  <div style={{ marginBottom: 12 }}>
                    <label>New Password:</label>
                    <input type="password" name="new" value={passwordForm.new} onChange={handlePasswordChange} style={{ width: '100%', padding: 8, marginTop: 4 }} />
                  </div>
                  <div style={{ marginBottom: 12 }}>
                    <label>Confirm New Password:</label>
                    <input type="password" name="confirm" value={passwordForm.confirm} onChange={handlePasswordChange} style={{ width: '100%', padding: 8, marginTop: 4 }} />
                  </div>
                  <Button type="primary" onClick={handlePasswordSubmit}>Update Password</Button>
                  {passwordMsg && <div style={{ color: passwordMsg.includes('success') ? 'green' : 'red', marginTop: 8 }}>{passwordMsg}</div>}
                </div>
              )}
            </>
          )}
        </div>
      );
    }
    if (selectedKey === 'support') {
      return (
        <div style={{ color: '#888', fontSize: 16, padding: 16 }}>
          For support, contact us at <a href="mailto:support@chapchaplaundry.com">support@chapchaplaundry.com</a> or call <span style={{ fontWeight: 'bold' }}>0712-345678</span>.
        </div>
      );
    }
    if (selectedKey === 'payments') {
      const columns = [
        { title: 'Payment ID', dataIndex: 'id', key: 'id' },
        { title: 'Order ID', dataIndex: 'orderId', key: 'orderId' },
        { title: 'Amount (KES)', dataIndex: 'amount', key: 'amount' },
        { title: 'Method', dataIndex: 'method', key: 'method' },
        { title: 'Date', dataIndex: 'date', key: 'date' },
        { title: 'Status', dataIndex: 'status', key: 'status' },
      ];
      return (
        <div style={{ color: '#888', fontSize: 16, padding: 24, background: '#fff', borderRadius: 12, maxWidth: 900, margin: '0 auto' }}>
          <Typography.Title level={4} style={{ color: '#223354' }}>Payment Instructions</Typography.Title>
          <ol style={{ marginBottom: 24, paddingLeft: 20 }}>
            <li>Place your laundry order and confirm the details.</li>
            <li>Wait for your order to be processed and completed by our team.</li>
            <li>When your order status changes to <b>Completed</b>:
              <ul>
                <li>You will receive two emails:</li>
                <li>1. An information email confirming your order is complete.</li>
                <li>2. An invoice email with a <b>Pay</b> button.</li>
              </ul>
            </li>
            <li>Click the <b>Pay</b> button in the invoice email to pay via M-Pesa.</li>
            <li>After payment, your order will be scheduled for delivery or pickup.</li>
            <li>You can also view your payment history and pending payments in this section.</li>
          </ol>
          <Typography.Title level={4} style={{ color: '#223354', marginTop: 32 }}>Payment History</Typography.Title>
          {paymentsError && <div style={{ color: 'red', marginBottom: 12 }}>{paymentsError}</div>}
          <Table
            columns={columns}
            dataSource={paymentHistory}
            loading={loadingPayments}
            rowKey="id"
            pagination={{ pageSize: 5 }}
            style={{ background: '#fff', borderRadius: 8 }}
            locale={{ emptyText: 'No completed payments found.' }}
          />
        </div>
      );
    }
    // End of renderContent
  }
  return (
    <>
      {showScratch && (
        <div className="scratch-modal-bg">
          <div className="scratch-modal">
            <Typography.Title level={4} style={{ color: '#2DE2C5' }}>Scratch Card</Typography.Title>
            <div style={{ margin: '16px 0' }}>
              <canvas
                ref={scratchCanvasRef}
                width={260}
                height={100}
                style={{ borderRadius: 12, background: '#fff', boxShadow: '0 2px 8px rgba(34,51,84,0.08)', touchAction: 'none' }}
              />
              {scratchRevealed && (
                <div style={{ position: 'absolute', left: 0, top: 0, width: 260, height: 100, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 28, color: '#2DE2C5', fontWeight: 700 }}>
                  +{scratchReward} Points!
                </div>
              )}
            </div>
            <Button style={{ marginTop: 24 }} onClick={() => { setShowScratch(false); setScratchRevealed(false); }}>Close</Button>
          </div>
        </div>
      )}
      <Layout style={{ minHeight: '100vh' }}>
        <Sider
          width={220}
          style={{ background: 'var(--sidebar-bg, #223354)' }}
          breakpoint="lg"
          collapsedWidth="0"
        >
          <div className="sidebar-logo" style={{ height: 64, display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 32 }}>
            <span style={{ fontSize: 28, color: 'var(--primary-accent, #2DE2C5)' }}>🧺</span>
            <span style={{ color: '#fff', fontWeight: 700, fontSize: 20, marginLeft: 8 }}>ChapChap Laundry</span>
          </div>
          <Menu mode="inline" theme="dark" selectedKeys={[selectedKey]} onClick={e => setSelectedKey(e.key)} style={{ fontSize: 16, background: 'var(--sidebar-bg, #223354)' }}>
            <Menu.Item key="dashboard" icon={<UserOutlined />}>Dashboard</Menu.Item>
            <Menu.Item key="orders" icon={<ShoppingCartOutlined />}>Orders</Menu.Item>
            <Menu.Item key="profile" icon={<ProfileOutlined />}>Profile</Menu.Item>
            <Menu.Item key="chatbot" icon={<UserOutlined />}>Chatbot</Menu.Item>
            <Menu.Item key="support" icon={<UserOutlined />}>Support</Menu.Item>
            <Menu.Item key="payments" icon={<CreditCardOutlined />}>Payments</Menu.Item>
          </Menu>
        </Sider>
        <Layout>
          <Header style={{ background: 'var(--primary-color, #223354)', color: '#fff', padding: '0 32px', display: 'flex', alignItems: 'center', height: 64, boxShadow: '0 2px 8px rgba(34,51,84,0.08)' }}>
            <Typography.Title level={3} style={{ color: '#fff', margin: 0, flex: 1, fontSize: 24 }}>ChapChap Laundry Portal</Typography.Title>
            <Button type="primary" danger style={{ marginLeft: 16, fontSize: 16 }} onClick={() => navigate('/')}>Log Out</Button>
          </Header>
          <Content style={{ padding: '32px 24px', background: '#f6f8fa', minHeight: 280 }}>
            <div style={{ maxWidth: 1100, margin: '0 auto' }}>
              {renderContent()}
            </div>
          </Content>
        </Layout>
      </Layout>
    </>
  );
}

export default CustomerPortal;