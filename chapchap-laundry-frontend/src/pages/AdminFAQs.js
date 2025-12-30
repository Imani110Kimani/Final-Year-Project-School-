import React, { useState, useEffect } from 'react';
import { Table, Typography, Button, Input, Modal, message } from 'antd';

function AdminFAQs() {
  const [faqs, setFaqs] = useState([]);
  const [loading, setLoading] = useState(false);
  const [editingFaq, setEditingFaq] = useState(null);
  const [modalVisible, setModalVisible] = useState(false);
  const [newFaq, setNewFaq] = useState({ question: '', answer: '' });

  useEffect(() => {
    setLoading(true);
    fetch('http://localhost:5000/faqs')
      .then(res => res.json())
      .then(data => {
        setFaqs(data.faqs || []);
        setLoading(false);
      })
      .catch(() => {
        setFaqs([]);
        setLoading(false);
      });
  }, []);

  const handleEdit = faq => {
    setEditingFaq(faq);
    setModalVisible(true);
    setNewFaq({ question: faq.question, answer: faq.answer });
  };

  const handleDelete = async faqId => {
    setLoading(true);
    try {
      const res = await fetch(`http://localhost:5000/faqs/${faqId}`, {
        method: 'DELETE',
      });
      if (res.ok) {
        setFaqs(faqs => faqs.filter(f => f.id !== faqId));
        message.success('FAQ deleted');
      } else {
        message.error('Failed to delete FAQ');
      }
    } catch (err) {
      message.error('Network error. Try again.');
    }
    setLoading(false);
  };

  const handleSave = async () => {
    setLoading(true);
    try {
      const res = await fetch(`http://localhost:5000/faqs/${editingFaq.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newFaq)
      });
      if (res.ok) {
        setFaqs(faqs => faqs.map(f => f.id === editingFaq.id ? { ...f, ...newFaq } : f));
        message.success('FAQ updated');
        setModalVisible(false);
        setEditingFaq(null);
      } else {
        message.error('Failed to update FAQ');
      }
    } catch (err) {
      message.error('Network error. Try again.');
    }
    setLoading(false);
  };

  const handleAdd = async () => {
    setLoading(true);
    try {
      const res = await fetch('http://localhost:5000/faqs', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newFaq)
      });
      const data = await res.json();
      if (res.ok && data.faq) {
        setFaqs(faqs => [...faqs, data.faq]);
        message.success('FAQ added');
        setModalVisible(false);
        setNewFaq({ question: '', answer: '' });
      } else {
        message.error('Failed to add FAQ');
      }
    } catch (err) {
      message.error('Network error. Try again.');
    }
    setLoading(false);
  };

  const columns = [
    { title: 'ID', dataIndex: 'id', key: 'id' },
    { title: 'Question', dataIndex: 'question', key: 'question' },
    { title: 'Answer', dataIndex: 'answer', key: 'answer' },
    { title: 'Actions', key: 'actions', render: (_, record) => (
      <>
        <Button size="small" onClick={() => handleEdit(record)} style={{ marginRight: 8 }}>Edit</Button>
        <Button danger size="small" onClick={() => handleDelete(record.id)}>Delete</Button>
      </>
    ) },
  ];

  return (
    <div style={{ maxWidth: 900, margin: '0 auto', padding: 32 }}>
      <Typography.Title level={2}>FAQ Management</Typography.Title>
      <Button type="primary" style={{ marginBottom: 16 }} onClick={() => { setModalVisible(true); setEditingFaq(null); setNewFaq({ question: '', answer: '' }); }}>Add FAQ</Button>
      <Table
        columns={columns}
        dataSource={faqs}
        loading={loading}
        rowKey="id"
        pagination={{ pageSize: 10 }}
      />
      <Modal
        title={editingFaq ? 'Edit FAQ' : 'Add FAQ'}
        open={modalVisible}
        onCancel={() => setModalVisible(false)}
        onOk={editingFaq ? handleSave : handleAdd}
        okText={editingFaq ? 'Save' : 'Add'}
      >
        <Input
          placeholder="Question"
          value={newFaq.question}
          onChange={e => setNewFaq(faq => ({ ...faq, question: e.target.value }))}
          style={{ marginBottom: 12 }}
        />
        <Input.TextArea
          placeholder="Answer"
          value={newFaq.answer}
          onChange={e => setNewFaq(faq => ({ ...faq, answer: e.target.value }))}
          rows={4}
        />
      </Modal>
    </div>
  );
}

export default AdminFAQs;
