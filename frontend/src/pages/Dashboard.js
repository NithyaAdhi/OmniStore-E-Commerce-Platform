import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { Container, Row, Col, Nav } from 'react-bootstrap';
import { LinkContainer } from 'react-router-bootstrap';
import { useAuth } from '../contexts/AuthContext';
import DashboardHome from '../components/DashboardHome';
import ProductManagement from '../components/ProductManagement';
import StoreSettings from '../components/StoreSettings';

const Dashboard = () => {
  const { state } = useAuth();

  return (
    <Container fluid>
      <Row>
        <Col md={3} lg={2} className="bg-light">
          <div className="p-3">
            <h5>Dashboard</h5>
            <Nav className="flex-column">
              <LinkContainer to="/dashboard">
                <Nav.Link>Overview</Nav.Link>
              </LinkContainer>
              <LinkContainer to="/dashboard/products">
                <Nav.Link>Products</Nav.Link>
              </LinkContainer>
              <LinkContainer to="/dashboard/settings">
                <Nav.Link>Store Settings</Nav.Link>
              </LinkContainer>
            </Nav>
            
            {state.tenant && (
              <div className="mt-4 p-2 bg-white rounded">
                <small className="text-muted">Your Store:</small>
                <div className="fw-bold">{state.tenant.storeName}</div>
                <small className="text-muted">
                  /store/{state.tenant.urlSlug}
                </small>
              </div>
            )}
          </div>
        </Col>
        
        <Col md={9} lg={10}>
          <div className="p-3">
            <Routes>
              <Route path="/" element={<DashboardHome />} />
              <Route path="/products" element={<ProductManagement />} />
              <Route path="/settings" element={<StoreSettings />} />
              <Route path="*" element={<Navigate to="/dashboard" replace />} />
            </Routes>
          </div>
        </Col>
      </Row>
    </Container>
  );
};

export default Dashboard;