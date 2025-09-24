import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Button, Spinner, Alert } from 'react-bootstrap';
import { useParams } from 'react-router-dom';
import { apiService } from '../services/apiService';
import { useCart } from '../contexts/CartContext';

const PublicStore = () => {
  const { urlSlug } = useParams();
  const [storeData, setStoreData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const { addItem } = useCart();

  useEffect(() => {
    const loadStoreData = async () => {
      if (!urlSlug) return;

      try {
        setLoading(true);
        const data = await apiService.getPublicStoreProducts(urlSlug);
        setStoreData(data);
      } catch (err) {
        setError(err.response?.status === 404 ? 'Store not found' : 'Failed to load store');
      } finally {
        setLoading(false);
      }
    };

    if (urlSlug) {
      loadStoreData();
    }
  }, [urlSlug]);

  const handleAddToCart = (product) => {
    addItem(product);
    // You could add a toast notification here
  };

  if (loading) {
    return (
      <Container className="text-center mt-5">
        <Spinner animation="border" />
        <p className="mt-2">Loading store...</p>
      </Container>
    );
  }

  if (error) {
    return (
      <Container className="mt-5">
        <Alert variant="danger" className="text-center">
          {error}
        </Alert>
      </Container>
    );
  }

  if (!storeData) {
    return (
      <Container className="mt-5">
        <Alert variant="warning" className="text-center">
          Store not found
        </Alert>
      </Container>
    );
  }

  return (
    <Container>
      <div className="text-center mb-5">
        <h1 className="display-4">{storeData.store.storeName}</h1>
        {storeData.store.description && (
          <p className="lead">{storeData.store.description}</p>
        )}
      </div>

      {storeData.products.length === 0 ? (
        <div className="text-center">
          <p>This store doesn't have any products yet.</p>
        </div>
      ) : (
        <Row>
          {storeData.products.map((product) => (
            <Col key={product.id} md={6} lg={4} className="mb-4">
              <Card className="h-100">
                {product.imageUrl && (
                  <Card.Img 
                    variant="top" 
                    src={product.imageUrl} 
                    style={{ height: '200px', objectFit: 'cover' }}
                  />
                )}
                <Card.Body className="d-flex flex-column">
                  <Card.Title>{product.name}</Card.Title>
                  <Card.Text className="flex-grow-1">
                    {product.description || 'No description available'}
                  </Card.Text>
                  <div className="mt-auto">
                    <div className="d-flex justify-content-between align-items-center">
                      <span className="h5 mb-0">${product.price.toFixed(2)}</span>
                      <Button 
                        variant="primary" 
                        onClick={() => handleAddToCart(product)}
                      >
                        Add to Cart
                      </Button>
                    </div>
                  </div>
                </Card.Body>
              </Card>
            </Col>
          ))}
        </Row>
      )}
    </Container>
  );
};

export default PublicStore;