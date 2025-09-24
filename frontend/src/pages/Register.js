import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Form, Button, Alert, Spinner } from 'react-bootstrap';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { apiService } from '../services/apiService';

const Register = () => {
  const { state, register, clearError } = useAuth();
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    firstName: '',
    lastName: '',
    storeName: '',
    urlSlug: '',
    storeDescription: '',
  });
  const [slugAvailability, setSlugAvailability] = useState({
    available: false,
    checked: false,
  });
  const [slugTimeout, setSlugTimeout] = useState(null);

  // Redirect if already authenticated
  useEffect(() => {
    if (state.isAuthenticated) {
      navigate('/dashboard');
    }
  }, [state.isAuthenticated, navigate]);

  // Clear errors when component mounts
  useEffect(() => {
    clearError();
  }, [clearError]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value,
    }));

    // Auto-generate URL slug from store name
    if (name === 'storeName') {
      const generatedSlug = value
        .toLowerCase()
        .replace(/[^a-z0-9\s-]/g, '')
        .replace(/\s+/g, '-')
        .replace(/-+/g, '-')
        .substring(0, 50);
      
      setFormData(prev => ({
        ...prev,
        urlSlug: generatedSlug,
      }));
      
      // Reset slug availability check
      setSlugAvailability({ available: false, checked: false });
    }

    // Check URL slug availability with debouncing
    if (name === 'urlSlug') {
      // Validate format - only allow lowercase letters, numbers, and hyphens
      const validatedValue = value.replace(/[^a-z0-9-]/g, '');
      
      // If the value was changed during validation, update the form
      if (validatedValue !== value) {
        setFormData(prev => ({
          ...prev,
          [name]: validatedValue,
        }));
        return; // Stop here since we're setting state again
      }
      
      setSlugAvailability({ available: false, checked: false });
      
      if (slugTimeout) {
        clearTimeout(slugTimeout);
      }

      if (value.trim()) {
        const timeout = setTimeout(async () => {
          try {
            console.log('Checking slug availability for:', value.trim());
            const result = await apiService.checkUrlSlugAvailability(value.trim());
            console.log('Slug availability result:', result);
            setSlugAvailability({ available: result.available, checked: true });
          } catch (error) {
            console.error('Slug availability check failed:', error);
            setSlugAvailability({ available: false, checked: true });
          }
        }, 500);
        setSlugTimeout(timeout);
      }
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Allow submission even if slug availability check failed (for testing)
    // if (!slugAvailability.available && slugAvailability.checked) {
    //   return;
    // }

    try {
      await register(formData);
      navigate('/dashboard');
    } catch (error) {
      // Error is handled by the auth context
    }
  };

  const isFormValid = formData.email && 
                     formData.password && 
                     formData.storeName && 
                     formData.urlSlug;

  return (
    <Container>
      <Row className="justify-content-center">
        <Col md={8} lg={6}>
          <Card>
            <Card.Body>
              <Card.Title className="text-center mb-4">
                <h3>Create Your Store</h3>
              </Card.Title>

              {state.error && (
                <Alert variant="danger" onClose={clearError} dismissible>
                  {typeof state.error === 'string' ? state.error : 'Registration failed. Please check your input and try again.'}
                </Alert>
              )}

              <Form onSubmit={handleSubmit}>
                <Row>
                  <Col md={6}>
                    <Form.Group className="mb-3">
                      <Form.Label>First Name</Form.Label>
                      <Form.Control
                        type="text"
                        name="firstName"
                        value={formData.firstName}
                        onChange={handleInputChange}
                        disabled={state.isLoading}
                      />
                    </Form.Group>
                  </Col>
                  <Col md={6}>
                    <Form.Group className="mb-3">
                      <Form.Label>Last Name</Form.Label>
                      <Form.Control
                        type="text"
                        name="lastName"
                        value={formData.lastName}
                        onChange={handleInputChange}
                        disabled={state.isLoading}
                      />
                    </Form.Group>
                  </Col>
                </Row>

                <Form.Group className="mb-3">
                  <Form.Label>Email *</Form.Label>
                  <Form.Control
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleInputChange}
                    required
                    disabled={state.isLoading}
                  />
                </Form.Group>

                <Form.Group className="mb-3">
                  <Form.Label>Password *</Form.Label>
                  <Form.Control
                    type="password"
                    name="password"
                    value={formData.password}
                    onChange={handleInputChange}
                    required
                    minLength={6}
                    disabled={state.isLoading}
                  />
                  <Form.Text className="text-muted">
                    Minimum 6 characters
                  </Form.Text>
                </Form.Group>

                <Form.Group className="mb-3">
                  <Form.Label>Store Name *</Form.Label>
                  <Form.Control
                    type="text"
                    name="storeName"
                    value={formData.storeName}
                    onChange={handleInputChange}
                    required
                    disabled={state.isLoading}
                  />
                </Form.Group>

                <Form.Group className="mb-3">
                  <Form.Label>Store URL Slug *</Form.Label>
                  <Form.Control
                    type="text"
                    name="urlSlug"
                    value={formData.urlSlug}
                    onChange={handleInputChange}
                    required
                    disabled={state.isLoading}
                    isValid={slugAvailability.checked && slugAvailability.available}
                    isInvalid={slugAvailability.checked && !slugAvailability.available}
                  />
                  <Form.Text className="text-muted">
                    Your store will be accessible at: /store/{formData.urlSlug}
                  </Form.Text>
                  {slugAvailability.checked && (
                    <div className={`mt-1 small ${slugAvailability.available ? 'text-success' : 'text-danger'}`}>
                      {slugAvailability.available ? '✓ URL slug is available' : '✗ URL slug is already taken'}
                    </div>
                  )}
                  {!slugAvailability.checked && formData.urlSlug && (
                    <div className="mt-1 small text-muted">
                      Checking availability...
                    </div>
                  )}
                </Form.Group>

                <Form.Group className="mb-3">
                  <Form.Label>Store Description</Form.Label>
                  <Form.Control
                    as="textarea"
                    rows={3}
                    name="storeDescription"
                    value={formData.storeDescription}
                    onChange={handleInputChange}
                    disabled={state.isLoading}
                  />
                </Form.Group>

                <Button
                  type="submit"
                  variant="primary"
                  className="w-100"
                  disabled={state.isLoading || !isFormValid}
                >
                  {state.isLoading ? (
                    <>
                      <Spinner
                        as="span"
                        animation="border"
                        size="sm"
                        role="status"
                        aria-hidden="true"
                        className="me-2"
                      />
                      Creating store...
                    </>
                  ) : (
                    'Create Store'
                  )}
                </Button>
              </Form>

              <div className="text-center mt-3">
                <p>
                  Already have a store? <Link to="/login">Login here</Link>
                </p>
              </div>
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </Container>
  );
};

export default Register;