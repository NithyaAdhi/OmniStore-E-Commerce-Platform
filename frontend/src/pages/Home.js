import React, { useState } from 'react';
import { Container, Row, Col, Card, Button, Form, Alert } from 'react-bootstrap';
import { useNavigate } from 'react-router-dom';

const Home = () => {
  const [storeUrl, setStoreUrl] = useState('');
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleVisitStore = (e) => {
    e.preventDefault();
    setError('');

    if (!storeUrl.trim()) {
      setError('Please enter a store URL');
      return;
    }

    // Extract the slug from the URL or use as-is if it's just the slug
    let slug = storeUrl.trim();
    if (slug.includes('/store/')) {
      slug = slug.split('/store/')[1];
    }
    if (slug.includes('/')) {
      slug = slug.split('/')[0];
    }

    navigate(`/store/${slug}`);
  };

  return (
    <Container>
      <Row className="justify-content-center">
        <Col md={8}>
          <div className="text-center mb-5">
            <h1 className="display-4 mb-4">Welcome to OmniStore</h1>
            <p className="lead">
              Create your own online store or browse existing stores. 
              OmniStore makes it easy to set up and manage your e-commerce presence.
            </p>
          </div>

          <Row className="mb-5">
            <Col md={6}>
              <Card className="h-100">
                <Card.Body className="text-center">
                  <Card.Title>Start Your Store</Card.Title>
                  <Card.Text>
                    Create your own online store in minutes. Manage products, 
                    track orders, and grow your business with our intuitive platform.
                  </Card.Text>
                  <Button 
                    variant="primary" 
                    size="lg"
                    onClick={() => navigate('/register')}
                  >
                    Create Store
                  </Button>
                </Card.Body>
              </Card>
            </Col>
            <Col md={6}>
              <Card className="h-100">
                <Card.Body className="text-center">
                  <Card.Title>Existing Store Owner?</Card.Title>
                  <Card.Text>
                    Access your store dashboard to manage products, view analytics, 
                    and update your store settings.
                  </Card.Text>
                  <Button 
                    variant="outline-primary" 
                    size="lg"
                    onClick={() => navigate('/login')}
                  >
                    Store Login
                  </Button>
                </Card.Body>
              </Card>
            </Col>
          </Row>

          <Row className="justify-content-center">
            <Col md={8}>
              <Card>
                <Card.Body>
                  <Card.Title className="text-center mb-4">Visit a Store</Card.Title>
                  <Form onSubmit={handleVisitStore}>
                    <Row>
                      <Col sm={8}>
                        <Form.Control
                          type="text"
                          placeholder="Enter store URL or slug (e.g., my-cool-shop)"
                          value={storeUrl}
                          onChange={(e) => setStoreUrl(e.target.value)}
                        />
                      </Col>
                      <Col sm={4}>
                        <Button type="submit" variant="success" className="w-100">
                          Visit Store
                        </Button>
                      </Col>
                    </Row>
                  </Form>
                  {error && (
                    <Alert variant="danger" className="mt-3">
                      {error}
                    </Alert>
                  )}
                </Card.Body>
              </Card>
            </Col>
          </Row>

          <div className="text-center mt-5">
            <h3>Key Features</h3>
            <Row className="mt-4">
              <Col md={4}>
                <h5>🏪 Multi-Tenant</h5>
                <p>Each store owner gets their own independent space</p>
              </Col>
              <Col md={4}>
                <h5>🔒 Secure</h5>
                <p>JWT authentication and tenant-aware data isolation</p>
              </Col>
              <Col md={4}>
                <h5>📱 Responsive</h5>
                <p>Works great on desktop, tablet, and mobile devices</p>
              </Col>
            </Row>
          </div>
        </Col>
      </Row>
    </Container>
  );
};

export default Home;