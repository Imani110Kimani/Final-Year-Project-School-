import React, { useState } from 'react';
import { Typography, Row, Col, Card, Statistic, Button, Carousel } from 'antd';
import { ArrowRightOutlined, SmileOutlined, StarOutlined, ThunderboltOutlined, RocketOutlined } from '@ant-design/icons';
import './Home.css';

const { Title, Paragraph, Text } = Typography;

const serviceColors = [
  'var(--primary-color)', 'var(--secondary-color)', 'var(--secondary-color)', 'var(--primary-color)'
];
const serviceLinks = [
  'https://fuachapchap.co.ke/services/explore_services/',
  'https://fuachapchap.co.ke/services/explore_services/',
  'https://fuachapchap.co.ke/services/explore_services/',
  'https://fuachapchap.co.ke/services/explore_services/'
];

const heroImages = [
  '/laundry1.png',
  '/laundry2.png',
  '/laundry3.png'
];

function Home() {
  const [showMoreAbout, setShowMoreAbout] = useState(false);

  return (
    <>
      {/* HERO SECTION with Carousel */}
      <div className="hero-section" style={{ minHeight: 416, display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column', background: '#f4f6fb', borderRadius: 24, margin: '32px 0', boxShadow: '0 8px 32px rgba(24,144,255,0.10)' }}>
        <div style={{ width: '95vw', maxWidth: 1100, margin: '0 auto', borderRadius: 24, overflow: 'hidden', background: '#e9ecf3', boxShadow: '0 4px 32px rgba(24,144,255,0.13)' }}>
          <Carousel autoplay dots effect="fade" style={{ borderRadius: 24, overflow: 'hidden' }}>
            {heroImages.map((src, idx) => (
              <div key={idx} style={{ width: '100%', aspectRatio: '16/5', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <img
                  src={src}
                  alt={`Laundry ${idx + 1}`}
                  style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
                />
              </div>
            ))}
          </Carousel>
        </div>
        <Title style={{ fontSize: 44, color: '#1a2340', fontWeight: 800, textAlign: 'center', margin: '32px 0 12px 0', letterSpacing: 0.5, textShadow: '0 2px 8px #fff' }}>
          Experience Effortless Laundry Service
        </Title>
        <Paragraph style={{ fontSize: 22, color: '#4a5677', textAlign: 'center', maxWidth: 600, margin: '0 auto 18px auto', fontWeight: 500 }}>
          Enjoy more free time while we handle your laundry with care, speed, and a smile.
        </Paragraph>
        <Button type="primary" size="large" style={{ fontWeight: 700, fontSize: 18, borderRadius: 8, marginTop: 8, background: 'var(--secondary-color)', border: 'none', color: '#fff' }}>Get Started</Button>
      </div>

      {/* HOW IT WORKS */}
      <div className="section fade-in-section" style={{ maxWidth: 1100, margin: '56px auto 0 auto', padding: '0 8px', background: 'var(--background-color)', borderRadius: 24, boxShadow: 'var(--box-shadow)' }}>
        <Title level={2} style={{ color: 'var(--primary-color)', textAlign: 'center', fontWeight: 700, letterSpacing: 1 }}>How It Works</Title>
        <Row gutter={[16, 32]} justify="center" style={{ marginBottom: 40 }}>
          {[
            { title: 'Schedule Pickup', desc: 'Easily schedule your laundry pickup online at your convenience.' },
            { title: 'We Collect & Clean', desc: 'Our team will pick up your laundry, and our experts will take care of the washing, drying, and folding.' },
            { title: 'Fast Delivery', desc: 'Enjoy fresh, clean laundry delivered back to you quickly and efficiently.' }
          ].map((step, idx) => (
            <Col xs={24} md={8} key={step.title}>
              <Card bordered={false} hoverable style={{ borderTop: `6px solid ${serviceColors[idx]}`, borderRadius: 20, minHeight: 200, boxShadow: '0 4px 16px rgba(24,144,255,0.08)', textAlign: 'center', background: '#f6faff', marginBottom: 0, padding: '24px 12px' }}>
                <Title level={4} style={{ color: serviceColors[idx], marginBottom: 12, fontWeight: 600 }}>{step.title}</Title>
                <Paragraph style={{ fontSize: 17, color: '#444', marginBottom: 0 }}>{step.desc}</Paragraph>
              </Card>
            </Col>
          ))}
        </Row>
      </div>

      {/* ABOUT US */}
      <div className="section fade-in-section" style={{ maxWidth: 900, margin: '56px auto 0 auto', padding: '0 8px', background: 'var(--card-bg-alt)', borderRadius: 24, boxShadow: '0 2px 12px rgba(250,173,20,0.07)' }}>
        <Title level={2} style={{ color: 'var(--secondary-color)', textAlign: 'center', fontWeight: 700, letterSpacing: 1 }}>About Us</Title>
        <Paragraph style={{ fontSize: 19, textAlign: 'center', marginBottom: 18, color: '#333', fontWeight: 500 }}>
          <strong>Fua Chap Chap</strong> is your trusted laundry partner in Chiromo and surrounding areas. We are dedicated to making laundry day effortless, fast, and affordable for students, residents, and professionals. Our team combines local expertise with a passion for service, ensuring your clothes are always fresh and your experience is always smooth.
        </Paragraph>
        <div style={{ textAlign: 'center', marginBottom: 10 }}>
          <Button type="link" style={{ fontSize: 16, color: '#faad14', fontWeight: 600 }} onClick={() => setShowMoreAbout(prev => !prev)}>
            {showMoreAbout ? 'Hide Details' : 'See More'}
          </Button>
        </div>
        {showMoreAbout && (
          <div>
            <Paragraph style={{ fontSize: 16, textAlign: 'center', marginBottom: 10, color: '#555', fontWeight: 400 }}>
              <strong>Our Mission:</strong> To deliver convenient, reliable, and high-quality laundry services that fit your busy lifestyle.
            </Paragraph>
            <Paragraph style={{ fontSize: 16, textAlign: 'center', marginBottom: 10, color: '#555', fontWeight: 400 }}>
              <strong>Our Team:</strong> Friendly, professional, and committed to your satisfaction. We treat every order with care and attention.
            </Paragraph>
            <Paragraph style={{ fontSize: 16, textAlign: 'center', marginBottom: 10, color: '#555', fontWeight: 400 }}>
              <strong>Why Choose Us?</strong> Fast turnaround, affordable prices, and a customer-first approach. Experience the difference with Fua Chap Chap!
            </Paragraph>
          </div>
        )}
      </div>

      {/* OUR SERVICES */}
      <div id="services" className="section fade-in-section" style={{ maxWidth: 1100, margin: '56px auto 0 auto', padding: '0 8px', background: 'var(--background-color)', borderRadius: 24, boxShadow: 'var(--box-shadow)' }}>
        <Title level={2} style={{ color: 'var(--secondary-color)', textAlign: 'center', fontWeight: 700, letterSpacing: 1 }}>Our Services</Title>
        <Row gutter={[16, 32]} justify="center" style={{ marginBottom: 40 }}>
          {[
            { title: 'Wash & Fold', items: ['Separation of lights and darks', 'Quality detergents', 'Neat folding'] },
            { title: 'Dry Cleaning', items: ['Stain removal experts', 'Careful handling', 'Garment protection'] },
            { title: 'Ironing Service', items: ['Expert pressing', 'Hanging or folding options'] },
            { title: 'Room Services', items: ['Light maintenance tasks', 'Room comfort'] }
          ].map((service, idx) => (
            <Col xs={24} md={6} key={service.title}>
              <a href={serviceLinks[idx]} target="_blank" rel="noopener noreferrer" style={{ textDecoration: 'none' }}>
                <Card bordered={false} hoverable style={{ borderTop: `6px solid ${serviceColors[idx]}`, borderRadius: 16, minHeight: 180, boxShadow: '0 2px 8px rgba(0,0,0,0.04)', background: '#fffbe6', textAlign: 'center', transition: 'transform 0.2s, box-shadow 0.2s' }}>
                  <Title level={4} style={{ color: serviceColors[idx], marginBottom: 8 }}>{service.title}</Title>
                  <ul style={{ paddingLeft: 18, color: '#444', fontSize: 16, textAlign: 'left', margin: '0 auto', maxWidth: 180 }}>
                    {service.items.map(item => <li key={item}>{item}</li>)}
                  </ul>
                  <Button type="link" style={{ color: serviceColors[idx], padding: 0 }}>Learn More <ArrowRightOutlined /></Button>
                </Card>
              </a>
            </Col>
          ))}
        </Row>
      </div>

      {/* ACHIEVEMENTS */}
      <div className="section fade-in-section" style={{ maxWidth: 1100, margin: '56px auto 0 auto', padding: '0 8px', background: 'var(--card-bg-alt)', borderRadius: 24, boxShadow: '0 2px 12px rgba(250,173,20,0.07)' }}>
        <Title level={2} style={{ color: 'var(--primary-color)', textAlign: 'center', fontWeight: 700, letterSpacing: 1 }}>Our Achievements</Title>
        <Row gutter={[16, 32]} justify="center" style={{ marginBottom: 40 }}>
          <Col xs={24} md={6}>
            <Card bordered={false} style={{ borderRadius: 16, textAlign: 'center', background: '#f6faff' }}>
              <RocketOutlined style={{ fontSize: 32, color: '#1890ff', marginBottom: 8 }} />
              <Statistic title="Happy Customers Served" value={500} suffix="++" valueStyle={{ color: '#1890ff' }} />
            </Card>
          </Col>
          <Col xs={24} md={6}>
            <Card bordered={false} style={{ borderRadius: 16, textAlign: 'center', background: '#fffbe6' }}>
              <SmileOutlined style={{ fontSize: 32, color: '#faad14', marginBottom: 8 }} />
              <Text strong style={{ color: '#faad14', fontSize: 18 }}>Awarded</Text>
              <Paragraph style={{ marginBottom: 0 }}>
                "Best Local Laundry Service" - 2024
              </Paragraph>
            </Card>
          </Col>
          <Col xs={24} md={6}>
            <Card bordered={false} style={{ borderRadius: 16, textAlign: 'center', background: '#f6faff' }}>
              <ThunderboltOutlined style={{ fontSize: 32, color: '#1890ff', marginBottom: 8 }} />
              <Statistic title="Successful Deliveries" value={600} suffix="++" valueStyle={{ color: '#1890ff' }} />
            </Card>
          </Col>
          <Col xs={24} md={6}>
            <Card bordered={false} style={{ borderRadius: 16, textAlign: 'center', background: '#fffbe6' }}>
              <StarOutlined style={{ fontSize: 32, color: '#faad14', marginBottom: 8 }} />
              <Statistic title="Avg. Customer Rating" value={4.8} suffix="/ 5" valueStyle={{ color: '#faad14' }} />
            </Card>
          </Col>
        </Row>
      </div>

      {/* SERVICE AREAS */}
      <div id="contact" className="section fade-in-section" style={{ maxWidth: 900, margin: '56px auto 0 auto', padding: '0 8px', background: 'var(--background-color)', borderRadius: 24, boxShadow: 'var(--box-shadow)' }}>
        <Title level={2} style={{ color: 'var(--primary-color)', textAlign: 'center', fontWeight: 700, letterSpacing: 1 }}>We Serve Chiromo and Surrounding Areas</Title>
        <Paragraph style={{ fontSize: 18, textAlign: 'center', marginBottom: 16, color: '#333', fontWeight: 500 }}>
          Our primary service areas include:
        </Paragraph>
        <Row gutter={[24, 24]} justify="center" style={{ marginBottom: 16 }}>
          <Col xs={24} sm={8} style={{ textAlign: 'center' }}>
            <Card bordered={false} style={{ background: '#fff', borderRadius: 14, boxShadow: '0 2px 8px rgba(24,144,255,0.07)', padding: 16 }}>
              <Title level={4} style={{ color: '#1890ff', marginBottom: 8 }}>Chiromo Hostels</Title>
              <Paragraph style={{ color: '#555', marginBottom: 0 }}>Convenient pickup and delivery for students.</Paragraph>
            </Card>
          </Col>
          <Col xs={24} sm={8} style={{ textAlign: 'center' }}>
            <Card bordered={false} style={{ background: '#fff', borderRadius: 14, boxShadow: '0 2px 8px rgba(24,144,255,0.07)', padding: 16 }}>
              <Title level={4} style={{ color: '#faad14', marginBottom: 8 }}>Qwetu Residence</Title>
              <Paragraph style={{ color: '#555', marginBottom: 0 }}>Premium laundry service for residents.</Paragraph>
            </Card>
          </Col>
          <Col xs={24} sm={8} style={{ textAlign: 'center' }}>
            <Card bordered={false} style={{ background: '#fff', borderRadius: 14, boxShadow: '0 2px 8px rgba(24,144,255,0.07)', padding: 16 }}>
              <Title level={4} style={{ color: '#1890ff', marginBottom: 8 }}>Qejani Residence</Title>
              <Paragraph style={{ color: '#555', marginBottom: 0 }}>Fast, reliable laundry for busy lifestyles.</Paragraph>
            </Card>
          </Col>
        </Row>
        <Paragraph style={{ fontSize: 16, textAlign: 'center', marginBottom: 8, color: '#555' }}>
          We are constantly expanding our service areas to better serve you. If you are located outside of these areas, please contact us to see if we can accommodate your needs.
        </Paragraph>
      </div>
    </>
  );
}

export default Home;
