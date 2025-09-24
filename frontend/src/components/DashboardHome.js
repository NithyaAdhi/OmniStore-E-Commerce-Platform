import React from 'react';
import { Card, Row, Col, Button } from 'react-bootstrap';
import { useAuth } from '../contexts/AuthContext';
import { useNavigate } from 'react-router-dom';

const DashboardHome = () => {
  const { state } = useAuth();
  const navigate = useNavigate();

  const storeUrl = `${window.location.origin}/store/${state.tenant?.urlSlug}`;

  const copyStoreUrl = () => {
    navigator.clipboard.writeText(storeUrl);
    // You could add a toast notification here
  };

  return (
    <div>
      <h2>Welcome to your dashboard, {state.user?.firstName || state.user?.email}!</h2>
      <p className="text-muted">Manage your store from here.</p>

      <Row className="mt-4">
        <Col md={6}>
          <Card>
            <Card.Body>
              <Card.Title>Store Information</Card.Title>
              <p><strong>Store Name:</strong> {state.tenant?.storeName}</p>
              <p><strong>URL Slug:</strong> {state.tenant?.urlSlug}</p>
              <p><strong>Description:</strong> {state.tenant?.description || 'No description'}</p>
              <p><strong>Store URL:</strong></p>
              <div className="d-flex">
                <input 
                  type="text" 
                  className="form-control me-2" 
                  value={storeUrl} 
                  readOnly 
                />
                <Button variant="outline-secondary" onClick={copyStoreUrl}>
                  Copy
                </Button>
              </div>
            </Card.Body>
          </Card>
        </Col>
        
        <Col md={6}>
          <Card>
            <Card.Body>
              <Card.Title>Quick Actions</Card.Title>
              <div className="d-grid gap-2">
                <Button 
                  variant="primary" 
                  onClick={() => navigate('/dashboard/products')}
                >
                  Manage Products
                </Button>
                <Button 
                  variant="outline-primary" 
                  onClick={() => navigate('/dashboard/settings')}
                >
                  Store Settings
                </Button>
                <Button 
                  variant="success" 
                  onClick={() => window.open(storeUrl, '_blank')}
                >
                  View Your Store
                </Button>
              </div>
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </div>
  );
};

export default DashboardHome;