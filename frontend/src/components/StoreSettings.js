import React, { useState } from 'react';
import { Card, Form, Button, Alert } from 'react-bootstrap';
import { useAuth } from '../contexts/AuthContext';
import { apiService } from '../services/apiService';

const StoreSettings = () => {
  const { state } = useAuth();
  const [formData, setFormData] = useState({
    storeName: state.tenant?.storeName || '',
    description: state.tenant?.description || '',
  });
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccess('');

    try {
      await apiService.updateCurrentTenant(formData);
      setSuccess('Store settings updated successfully!');
    } catch (err) {
      setError('Failed to update store settings');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <h2>Store Settings</h2>
      <p className="text-muted">Update your store information</p>

      <Card>
        <Card.Body>
          {success && <Alert variant="success">{success}</Alert>}
          {error && <Alert variant="danger">{error}</Alert>}

          <Form onSubmit={handleSubmit}>
            <Form.Group className="mb-3">
              <Form.Label>Store Name</Form.Label>
              <Form.Control
                type="text"
                name="storeName"
                value={formData.storeName}
                onChange={handleInputChange}
                required
                disabled={loading}
              />
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label>URL Slug</Form.Label>
              <Form.Control
                type="text"
                value={state.tenant?.urlSlug || ''}
                disabled
                readOnly
              />
              <Form.Text className="text-muted">
                URL slug cannot be changed after registration
              </Form.Text>
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label>Store Description</Form.Label>
              <Form.Control
                as="textarea"
                rows={4}
                name="description"
                value={formData.description}
                onChange={handleInputChange}
                disabled={loading}
              />
            </Form.Group>

            <Button type="submit" variant="primary" disabled={loading}>
              {loading ? 'Updating...' : 'Update Settings'}
            </Button>
          </Form>
        </Card.Body>
      </Card>
    </div>
  );
};

export default StoreSettings;