import React, { useState, useRef, useEffect } from 'react';
import { Typography, Row, Col, Card, Statistic, Button, Carousel } from 'antd';
import { ArrowRightOutlined, SmileOutlined, StarOutlined, ThunderboltOutlined, CheckCircleOutlined, HeartOutlined, CoffeeOutlined } from '@ant-design/icons';
import AccessTimeFilledIcon from '@mui/icons-material/AccessTimeFilled';
import LocalShippingIcon from '@mui/icons-material/LocalShipping';
import ThumbUpIcon from '@mui/icons-material/ThumbUp';
import VerifiedUserIcon from '@mui/icons-material/VerifiedUser';
import GroupsIcon from '@mui/icons-material/Groups';
import AccessTimeIcon from '@mui/icons-material/AccessTime';
import StarsIcon from '@mui/icons-material/Stars';
import ApartmentIcon from '@mui/icons-material/Apartment';
import './Home.css';

const { Title, Paragraph, Text } = Typography;

const serviceColors = [
  'var(--primary-color)', 'var(--secondary-color)', 'var(--accent-color)'
];
const serviceLinks = [
  'https://fuachapchap.co.ke/services/explore_services/',
  'https://fuachapchap.co.ke/services/explore_services/',
  'https://fuachapchap.co.ke/services/explore_services/',
  'https://fuachapchap.co.ke/services/explore_services/'
];

const heroImages = [
  '/njeri-heroes.png',
  '/njeri-pickup.png',
  '/omondi-heroes.png',
  '/chapchap-heroes.png'
];

const heroTexts = [
  "Busy weekends? Laundry done in a flash!",
  "Fresh, clean clothes delivered to you.",
  "Look sharp without the hassle!",
  "Reliable service for students like you!"
];

// Custom CountUp Component
const CountUp = ({ end, duration = 2000, suffix = '', decimals = 0 }) => {
  const [count, setCount] = useState(0);

  useEffect(() => {
    let startTime = null;
    const animate = (timestamp) => {
      if (!startTime) startTime = timestamp;
      const progress = (timestamp - startTime) / duration;

      if (progress < 1) {
        setCount(Math.floor(progress * end * Math.pow(10, decimals)) / Math.pow(10, decimals));
        requestAnimationFrame(animate);
      } else {
        setCount(end);
      }
    };

    requestAnimationFrame(animate);
  }, [end, duration, decimals]);

  return (
    <span>
      {count.toFixed(decimals)}{suffix}
    </span>
  );
};

// Custom Hook to detect if element is in view
const useInView = (ref) => {
  const [isInView, setIsInView] = useState(false);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsInView(true);
          observer.unobserve(entry.target);
        }
      },
      { threshold: 0.2 }
    );

    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, [ref]);

  return isInView;
};

function Home() {
  const [hoveredCardIdx, setHoveredCardIdx] = useState(null);
  const achievementsRef = useRef(null);
  const isAchievementsInView = useInView(achievementsRef);

  return (
    <>
      {/* HERO SECTION with Carousel */}
      <div className="hero-section" style={{ minHeight: 416, display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column', background: '#f4f6fb', borderRadius: 24, margin: '32px 0', boxShadow: '0 8px 32px rgba(24,144,255,0.10)' }}>
        <div style={{ width: '95vw', maxWidth: 1100, margin: '0 auto', borderRadius: 24, overflow: 'hidden', background: '#e9ecf3', boxShadow: '0 4px 32px #AACDDC)' }}>
          <Carousel autoplay dots effect="fade" style={{ borderRadius: 24, overflow: 'hidden' }}>
            {heroImages.map((src, idx) => (
              <div key={idx} style={{ width: '100%', aspectRatio: '16/5', display: 'flex', alignItems: 'center', justifyContent: 'center', position: 'relative' }}>
                <img
                  src={src}
                  alt={`Hero ${idx + 1}`}
                  style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block', filter: 'blur(1px)' }}
                />
                <div style={{
                  position: 'absolute',
                  top: '35%',
                  left: '50%',
                  transform: 'translateX(-50%)',
                  color: '#fff',
                  fontSize: 32,
                  fontWeight: 800,
                  textAlign: 'center',
                  textShadow: '2px 2px 8px rgba(0,0,0,0.7)',
                  maxWidth: '80%',
                  lineHeight: 1.2
                }}>
                  {heroTexts[idx]}
                </div>
                <Button type="primary" size="large" style={{ position: 'absolute', top: '55%', left: '50%', transform: 'translateX(-50%)', background: 'var(--secondary-color)', border: 'none', color: '#fff', fontWeight: 700, fontSize: 18 }}>Begin Now <ArrowRightOutlined /></Button>
              </div>
            ))}
          </Carousel>
        </div>
  
      </div>

      {/* QUICK PROCESS */}
      <div className="section fade-in-section" style={{ maxWidth: 1100, margin: '56px auto 0 auto', padding: '24px 16px', background: 'var(--background-color)', borderRadius: 24, boxShadow: 'var(--box-shadow)' }}>
        <Title level={2} style={{ color: 'var(--primary-color)', textAlign: 'center', fontWeight: 700, letterSpacing: 1, marginBottom: 32 }}>Quick Process</Title>
        <Row gutter={[24, 32]} justify="center" style={{ marginBottom: 40 }}>
          {[
            { title: 'Quick Schedule', desc: 'Book pickup in seconds via app – no waiting in lines!', icon: <AccessTimeFilledIcon style={{ fontSize: 40, color: 'var(--primary-color)' }} /> },
            { title: 'Expert Care', desc: 'Our pros handle washing, drying, and folding with top-notch care.', icon: <ThumbUpIcon style={{ fontSize: 40, color: 'var(--accent-color)' }} /> },
            { title: 'Swift Delivery', desc: 'Fresh laundry back at your door – study without interruptions!', icon: <LocalShippingIcon style={{ fontSize: 40, color: 'var(--primary-color)' }} /> }
          ].map((step, idx) => (
            <Col xs={24} md={8} key={step.title}>
              <Card 
                bordered={false} 
                hoverable 
                className="card-hover" 
                onMouseEnter={() => setHoveredCardIdx(idx)}
                onMouseLeave={() => setHoveredCardIdx(null)}
                style={{ borderRadius: 20, minHeight: 240, boxShadow: '0 4px 20px rgba(0, 0, 0, 0.12)', textAlign: 'center', background: 'var(--card-bg)', marginBottom: 0, padding: '32px 20px', display: 'flex', flexDirection: 'column', justifyContent: 'center', overflow: 'visible' }}>
                <div className={hoveredCardIdx === idx && (idx === 0 ? 'schedule-icon-animate' : idx === 1 ? 'thumbsup-icon-animate' : idx === 2 ? 'shipping-icon-animate' : '')} style={{ marginBottom: 16 }}>{step.icon}</div>
                <Title level={4} style={{ color: serviceColors[idx], marginBottom: 12, fontWeight: 600, wordWrap: 'break-word' }}>{step.title}</Title>
                <Paragraph style={{ fontSize: 16, color: '#444', marginBottom: 0, wordWrap: 'break-word', lineHeight: 1.5 }}>{step.desc}</Paragraph>
              </Card>
            </Col>
          ))}
        </Row>
      </div>




      {/* ABOUT US */}
      <div 
        className="section fade-in-section" 
        style={{ maxWidth: 900, margin: '56px auto 0 auto', padding: '32px 24px', background: 'transparent', border: '2px solid var(--secondary-color)', borderRadius: 24, boxShadow: 'none' }}>
        <Title level={2} style={{ color: 'var(--secondary-color)', textAlign: 'center', fontWeight: 700, letterSpacing: 1 }}>About Us</Title>
        <Paragraph style={{ fontSize: 19, textAlign: 'center', marginBottom: 0, color: '#333', fontWeight: 500 }}>
          <strong>Fua Chap Chap</strong> is your trusted laundry partner in Chiromo and surrounding areas. We are dedicated to making laundry day effortless, fast, and affordable for students, residents, and professionals. Our team combines local expertise with a passion for service, ensuring your clothes are always fresh and your experience is always smooth.
        </Paragraph>
      </div>

      {/* OUR SERVICES */}
      <div id="services" className="section fade-in-section" style={{ maxWidth: 1100, margin: '56px auto 0 auto', padding: '24px 16px', background: 'transparent', borderRadius: 24, boxShadow: 'none' }}>
        <Title level={2} style={{ color: 'var(--secondary-color)', textAlign: 'center', fontWeight: 700, letterSpacing: 1, marginBottom: 32 }}>Our Services</Title>
        <div style={{ maxWidth: 900, margin: '0 auto' }}>
          <Carousel autoplay dots effect="fade" autoplayInterval={3000} style={{ borderRadius: 24, overflow: 'hidden', background: '#fff', boxShadow: '0 4px 20px rgba(0, 0, 0, 0.12)' }}>
            {[
              { 
                title: 'Wash & Fold', 
                video: '/wash-fold-service.mp4',
                description: 'Professional washing with separation of lights and darks, quality detergents, and neat expert folding for all your garments.' 
              },
              { 
                title: 'Dry Cleaning', 
                video: '/dry-cleaning-service.mp4',
                description: 'Expert stain removal specialists with careful handling techniques and advanced garment protection for delicate fabrics.' 
              },
              { 
                title: 'Ironing Service', 
                video: '/ironing-service.mp4',
                description: 'Professional expert pressing with flexible options - hanging or folding - to keep your clothes crisp and ready to wear.' 
              },
              { 
                title: 'Room Services', 
                video: '/room-service.mp4',
                description: 'Light maintenance tasks and room comfort services to help keep your space clean and organized.' 
              }
            ].map((service, idx) => (
              <div key={service.title} style={{ borderRadius: 24, overflow: 'hidden' }}>
                <div style={{ display: 'flex', alignItems: 'stretch', height: 400, borderRadius: 24 }}>
                  {/* Video Section */}
                  <div style={{ flex: 1, overflow: 'hidden', background: '#f0f0f0', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <video 
                      src={service.video}
                      style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                      autoPlay
                      muted
                      loop
                    />
                  </div>
                  {/* Text Section */}
                  <div style={{ flex: 1, padding: '40px 32px', display: 'flex', flexDirection: 'column', justifyContent: 'center', background: '#fff' }}>
                    <Title level={2} style={{ color: 'var(--secondary-color)', marginBottom: 16, marginTop: 0 }}>{service.title}</Title>
                    <Paragraph style={{ fontSize: 18, color: '#555', marginBottom: 24, lineHeight: 1.6 }}>
                      {service.description}
                    </Paragraph>
                    <a href={serviceLinks[idx]} target="_blank" rel="noopener noreferrer">
                      <Button type="primary" size="large" style={{ background: 'var(--secondary-color)', border: 'none', width: 'fit-content' }}>
                        Learn More <ArrowRightOutlined />
                      </Button>
                    </a>
                  </div>
                </div>
              </div>
            ))}
          </Carousel>
        </div>
      </div>

      {/* ACHIEVEMENTS */}
      <div ref={achievementsRef} className="section fade-in-section" style={{ maxWidth: 1100, margin: '56px auto 0 auto', padding: '24px 16px', background: 'transparent', borderRadius: 24, boxShadow: 'none' }}>
        <Title level={2} style={{ color: 'var(--primary-color)', textAlign: 'center', fontWeight: 700, letterSpacing: 1, marginBottom: 40 }}>Our Achievements</Title>
        <Row gutter={[24, 32]} justify="center" style={{ marginBottom: 40 }}>
          <Col xs={24} md={6}>
            <Card bordered={false} style={{ borderRadius: 20, textAlign: 'center', background: 'linear-gradient(135deg, #f0f6ff 0%, #e6f7ff 100%)', padding: '32px 20px', boxShadow: '0 4px 16px rgba(24,144,255,0.12)', transition: 'transform 0.3s, box-shadow 0.3s', minHeight: 280, display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center' }} className="card-hover">
              <GroupsIcon style={{ fontSize: 40, color: 'var(--primary-color)', marginBottom: 16 }} />
              <div>
                <div style={{ fontSize: 28, fontWeight: 700, color: 'var(--primary-color)' }}>
                  {isAchievementsInView && <CountUp end={1000} duration={4000} suffix="+" />}
                </div>
                <div style={{ fontSize: 14, color: '#666', marginTop: 8 }}>Students Served</div>
              </div>
            </Card>
          </Col>
          <Col xs={24} md={6}>
            <Card bordered={false} style={{ borderRadius: 20, textAlign: 'center', background: 'linear-gradient(135deg, #fffbe6 0%, #fff7cc 100%)', padding: '32px 20px', boxShadow: '0 4px 16px rgba(255,193,7,0.12)', transition: 'transform 0.3s, box-shadow 0.3s', minHeight: 280, display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center' }} className="card-hover">
              <VerifiedUserIcon style={{ fontSize: 40, color: 'var(--secondary-color)', marginBottom: 16 }} />
              <Title level={4} style={{ color: 'var(--secondary-color)', marginBottom: 12, fontWeight: 700 }}>Trusted Choice</Title>
              <Paragraph style={{ marginBottom: 0, color: '#666', fontSize: 15 }}>
                "Top Laundry Service"
              </Paragraph>
            </Card>
          </Col>
          <Col xs={24} md={6}>
            <Card bordered={false} style={{ borderRadius: 20, textAlign: 'center', background: 'linear-gradient(135deg, #f0f6ff 0%, #e6f7ff 100%)', padding: '32px 20px', boxShadow: '0 4px 16px rgba(52,211,153,0.12)', transition: 'transform 0.3s, box-shadow 0.3s', minHeight: 280, display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center' }} className="card-hover">
              <AccessTimeIcon style={{ fontSize: 40, color: 'var(--accent-color)', marginBottom: 16 }} />
              <div>
                <div style={{ fontSize: 28, fontWeight: 700, color: 'var(--accent-color)' }}>
                  {isAchievementsInView && <CountUp end={24} duration={4000} suffix=" hrs" />}
                </div>
                <div style={{ fontSize: 14, color: '#666', marginTop: 8 }}>Avg. Turnaround</div>
              </div>
            </Card>
          </Col>
          <Col xs={24} md={6}>
            <Card bordered={false} style={{ borderRadius: 20, textAlign: 'center', background: 'linear-gradient(135deg, #fff5e6 0%, #ffe4cc 100%)', padding: '32px 20px', boxShadow: '0 4px 16px rgba(255,140,0,0.12)', transition: 'transform 0.3s, box-shadow 0.3s', minHeight: 280, display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center' }} className="card-hover">
              <StarsIcon style={{ fontSize: 40, color: 'var(--primary-color)', marginBottom: 16 }} />
              <div>
                <div style={{ fontSize: 28, fontWeight: 700, color: 'var(--primary-color)' }}>
                  {isAchievementsInView && <CountUp end={4.9} duration={4000} suffix="/ 5" decimals={1} />}
                </div>
                <div style={{ fontSize: 14, color: '#666', marginTop: 8 }}>Student Rating</div>
              </div>
            </Card>
          </Col>
        </Row>
      </div>

      {/* SERVICE AREAS */}
      <div id="contact" className="section fade-in-section" style={{ maxWidth: 1000, margin: '56px auto 0 auto', padding: '24px 16px', background: 'transparent', borderRadius: 24, boxShadow: 'none' }}>
        <Title level={2} style={{ color: 'var(--primary-color)', textAlign: 'center', fontWeight: 700, letterSpacing: 1, marginBottom: 16 }}>We Serve Chiromo and Surrounding Areas</Title>
        <Paragraph style={{ fontSize: 18, textAlign: 'center', marginBottom: 32, color: '#333', fontWeight: 500 }}>
          Our primary service areas include:
        </Paragraph>
        <div style={{ maxWidth: 850, margin: '0 auto' }}>
          <Carousel autoplay dots effect="fade" autoplayInterval={4000} style={{ borderRadius: 24, overflow: 'hidden' }}>
            {[
              [
                { title: 'Chiromo Hostels', desc: 'Convenient pickup and delivery for students.', color: '#AACDDC' },
                { title: 'Qwetu Residence', desc: 'Premium laundry service for residents.', color: '#AACDDC' }
              ],
              [
                { title: 'Qejani Residence', desc: 'Fast, reliable laundry for busy lifestyles.', color: '#AACDDC' },
                { title: 'Nearby Areas', desc: 'We are expanding to serve more communities.', color: '#AACDDC' }
              ]
            ].map((slideAreas, slideIdx) => (
              <div key={slideIdx} style={{ display: 'flex', justifyContent: 'center' }}>
                <Row gutter={[24, 24]} justify="center" style={{ width: '100%' }}>
                  {slideAreas.map((area, idx) => (
                    <Col xs={24} sm={12} key={area.title}>
                      <Card 
                        bordered={false} 
                        style={{ 
                          background: 'linear-gradient(135deg, #f0f6ff 0%, #e6f7ff 100%)', 
                          borderRadius: 20, 
                          boxShadow: '0 4px 20px rgba(0, 0, 0, 0.12)', 
                          padding: '32px 24px', 
                          textAlign: 'center',
                          height: '100%',
                          display: 'flex',
                          flexDirection: 'column',
                          justifyContent: 'center',
                          alignItems: 'center'
                        }}
                        className="service-area-card"
                      >
                        <ApartmentIcon style={{ fontSize: 48, color: area.color, marginBottom: 16 }} />
                        <Title level={3} style={{ color: area.color, marginBottom: 12, fontWeight: 700, marginTop: 0 }}>
                          {area.title}
                        </Title>
                        <Paragraph style={{ color: '#555', marginBottom: 0, fontSize: 16, lineHeight: 1.6 }}>
                          {area.desc}
                        </Paragraph>
                      </Card>
                    </Col>
                  ))}
                </Row>
              </div>
            ))}
          </Carousel>
        </div>
        <Paragraph style={{ fontSize: 16, textAlign: 'center', marginTop: 32, marginBottom: 0, color: '#666' }}>
          We are constantly expanding our service areas to better serve you. If you are located outside of these areas, please contact us to see if we can accommodate your needs.
        </Paragraph>
      </div>
    </>
  );
}

export default Home;
