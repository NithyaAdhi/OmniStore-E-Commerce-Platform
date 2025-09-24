import React, { useState } from 'react';
import { Container, Row, Col, Card, Button, Table, Modal, Form } from 'react-bootstrap';
import { useCart } from '../contexts/CartContext';
import { useAuth } from '../contexts/AuthContext';
import jsPDF from 'jspdf';

const Cart = () => {
  const { cart, updateItem, removeItem, clearCart } = useCart();
  const { state } = useAuth();
  const [showCheckoutModal, setShowCheckoutModal] = useState(false);
  const [customerInfo, setCustomerInfo] = useState({
    name: state.user ? `${state.user.firstName || ''} ${state.user.lastName || ''}`.trim() : '',
    email: state.user ? state.user.email : '',
    address: '',
    phone: '',
    notes: ''
  });
  const [orderPlaced, setOrderPlaced] = useState(false);
  const [orderNumber, setOrderNumber] = useState('');

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setCustomerInfo(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleQuantityChange = (productId, newQuantity) => {
    if (newQuantity <= 0) {
      removeItem(productId);
    } else {
      updateItem(productId, newQuantity);
    }
  };

  const handleCheckout = () => {
    setShowCheckoutModal(true);
  };

  const handlePlaceOrder = () => {
    // Generate a random order number
    const randomOrderNumber = `ORD-${Math.floor(Math.random() * 1000000).toString().padStart(6, '0')}`;
    setOrderNumber(randomOrderNumber);
    setOrderPlaced(true);
    
    // Generate PDF invoice/receipt
    generateOrderPDF(randomOrderNumber);
    
    // In a real application, you would send this data to your backend
    console.log('Order placed:', {
      orderNumber: randomOrderNumber,
      customerInfo,
      items: cart.items,
      total: cart.total,
      paymentMethod: 'On Arrival',
      orderDate: new Date().toISOString()
    });
  };

  const generateOrderPDF = (orderNumber) => {
    // Create a new PDF document
    const doc = new jsPDF();
    const pageWidth = doc.internal.pageSize.getWidth();
    const margin = 20;
    let yPosition = 20;
    
    // Add header
    doc.setFontSize(20);
    doc.setFont('helvetica', 'bold');
    doc.text('Order Receipt', pageWidth / 2, yPosition, { align: 'center' });
    
    yPosition += 15;
    doc.setFontSize(12);
    doc.setFont('helvetica', 'normal');
    doc.text(`Order #: ${orderNumber}`, margin, yPosition);
    
    yPosition += 10;
    doc.text(`Date: ${new Date().toLocaleDateString()}`, margin, yPosition);
    
    yPosition += 10;
    doc.text(`Payment Method: Payment on Arrival`, margin, yPosition);
    
    // Add customer information
    yPosition += 20;
    doc.setFont('helvetica', 'bold');
    doc.text('Customer Information:', margin, yPosition);
    
    yPosition += 10;
    doc.setFont('helvetica', 'normal');
    doc.text(`Name: ${customerInfo.name}`, margin, yPosition);
    
    yPosition += 10;
    doc.text(`Email: ${customerInfo.email}`, margin, yPosition);
    
    yPosition += 10;
    doc.text(`Phone: ${customerInfo.phone}`, margin, yPosition);
    
    yPosition += 10;
    doc.text(`Delivery Address:`, margin, yPosition);
    
    yPosition += 10;
    // Split address into multiple lines if needed
    const addressLines = doc.splitTextToSize(customerInfo.address, pageWidth - 2 * margin);
    doc.text(addressLines, margin, yPosition);
    
    yPosition += addressLines.length * 10 + 10;
    
    // Add order items
    doc.setFont('helvetica', 'bold');
    doc.text('Order Items:', margin, yPosition);
    
    yPosition += 10;
    // Table headers
    doc.text('Item', margin, yPosition);
    doc.text('Qty', pageWidth - 80, yPosition);
    doc.text('Price', pageWidth - 60, yPosition);
    doc.text('Total', pageWidth - 40, yPosition);
    
    // Draw a line under the headers
    yPosition += 5;
    doc.line(margin, yPosition, pageWidth - margin, yPosition);
    
    yPosition += 10;
    doc.setFont('helvetica', 'normal');
    
    // Add each item
    cart.items.forEach(item => {
      const itemName = item.product.name.length > 25 
        ? item.product.name.substring(0, 25) + '...' 
        : item.product.name;
      
      doc.text(itemName, margin, yPosition);
      doc.text(item.quantity.toString(), pageWidth - 80, yPosition);
      doc.text(`$${item.product.price.toFixed(2)}`, pageWidth - 60, yPosition);
      doc.text(`$${(item.product.price * item.quantity).toFixed(2)}`, pageWidth - 40, yPosition);
      
      yPosition += 10;
      
      // Check if we need a new page
      if (yPosition > 270) {
        doc.addPage();
        yPosition = 20;
      }
    });
    
    // Draw a line above the total
    doc.line(margin, yPosition, pageWidth - margin, yPosition);
    
    yPosition += 10;
    doc.setFont('helvetica', 'bold');
    doc.text('Total:', pageWidth - 80, yPosition);
    doc.text(`$${cart.total.toFixed(2)}`, pageWidth - 40, yPosition);
    
    // Add notes at the bottom
    yPosition += 30;
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(10);
    doc.text('Thank you for shopping with us!', margin, yPosition);
    
    yPosition += 10;
    doc.text('Please present this receipt at the time of delivery for payment.', margin, yPosition);
    
    // Save the PDF
    doc.save(`order-receipt-${orderNumber}.pdf`);
  };

  const handleCloseModal = () => {
    if (orderPlaced) {
      clearCart();
    }
    setShowCheckoutModal(false);
    setOrderPlaced(false);
  };

  if (cart.items.length === 0) {
    return (
      <Container>
        <div className="text-center mt-5">
          <h2>Your Cart is Empty</h2>
          <p>Add some products to your cart to see them here.</p>
        </div>
      </Container>
    );
  }

  return (
    <Container>
      <h2 className="mb-4">Shopping Cart</h2>
      
      <Row>
        <Col md={8}>
          <Card>
            <Card.Body>
              <Table responsive>
                <thead>
                  <tr>
                    <th>Product</th>
                    <th>Price</th>
                    <th>Quantity</th>
                    <th>Total</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {cart.items.map((item) => (
                    <tr key={item.product.id}>
                      <td>
                        <div className="d-flex align-items-center">
                          {item.product.imageUrl && (
                            <img
                              src={item.product.imageUrl}
                              alt={item.product.name}
                              style={{ width: '50px', height: '50px', objectFit: 'cover' }}
                              className="me-3"
                            />
                          )}
                          <div>
                            <div className="fw-bold">{item.product.name}</div>
                            {item.product.description && (
                              <small className="text-muted">
                                {item.product.description.length > 50
                                  ? `${item.product.description.substring(0, 50)}...`
                                  : item.product.description}
                              </small>
                            )}
                          </div>
                        </div>
                      </td>
                      <td>${item.product.price.toFixed(2)}</td>
                      <td>
                        <div className="d-flex align-items-center">
                          <Button
                            size="sm"
                            variant="outline-secondary"
                            onClick={() => handleQuantityChange(item.product.id, item.quantity - 1)}
                          >
                            -
                          </Button>
                          <span className="mx-2">{item.quantity}</span>
                          <Button
                            size="sm"
                            variant="outline-secondary"
                            onClick={() => handleQuantityChange(item.product.id, item.quantity + 1)}
                          >
                            +
                          </Button>
                        </div>
                      </td>
                      <td>${(item.product.price * item.quantity).toFixed(2)}</td>
                      <td>
                        <Button
                          size="sm"
                          variant="outline-danger"
                          onClick={() => removeItem(item.product.id)}
                        >
                          Remove
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </Table>
            </Card.Body>
          </Card>
        </Col>
        
        <Col md={4}>
          <Card>
            <Card.Body>
              <Card.Title>Order Summary</Card.Title>
              <hr />
              <div className="d-flex justify-content-between">
                <span>Subtotal:</span>
                <span>${cart.total.toFixed(2)}</span>
              </div>
              <div className="d-flex justify-content-between">
                <span>Shipping:</span>
                <span>Free</span>
              </div>
              <hr />
              <div className="d-flex justify-content-between fw-bold">
                <span>Total:</span>
                <span>${cart.total.toFixed(2)}</span>
              </div>
              <hr />
              <div className="d-grid gap-2">
                <Button variant="primary" size="lg" onClick={handleCheckout} className="d-flex align-items-center justify-content-center">
                  <i className="bi bi-credit-card me-2"></i> Proceed to Checkout
                </Button>
                <Button variant="outline-secondary" onClick={clearCart}>
                  <i className="bi bi-trash me-2"></i> Clear Cart
                </Button>
              </div>
            </Card.Body>
          </Card>
        </Col>
      </Row>
      
      {/* Checkout Modal */}
      <Modal show={showCheckoutModal} onHide={handleCloseModal} size="lg">
        <Modal.Header closeButton>
          <Modal.Title>{orderPlaced ? 'Order Confirmation' : 'Checkout'}</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {!orderPlaced ? (
            <>
              <h5>Customer Information</h5>
              <Form>
                <Row>
                  <Col md={6}>
                    <Form.Group className="mb-3">
                      <Form.Label>Full Name</Form.Label>
                      <Form.Control
                        type="text"
                        name="name"
                        value={customerInfo.name}
                        onChange={handleInputChange}
                        required
                      />
                    </Form.Group>
                  </Col>
                  <Col md={6}>
                    <Form.Group className="mb-3">
                      <Form.Label>Email</Form.Label>
                      <Form.Control
                        type="email"
                        name="email"
                        value={customerInfo.email}
                        onChange={handleInputChange}
                        required
                      />
                    </Form.Group>
                  </Col>
                </Row>
                <Row>
                  <Col md={6}>
                    <Form.Group className="mb-3">
                      <Form.Label>Phone Number</Form.Label>
                      <Form.Control
                        type="tel"
                        name="phone"
                        value={customerInfo.phone}
                        onChange={handleInputChange}
                        required
                      />
                    </Form.Group>
                  </Col>
                  <Col md={6}>
                    <Form.Group className="mb-3">
                      <Form.Label>Delivery Address</Form.Label>
                      <Form.Control
                        as="textarea"
                        rows={2}
                        name="address"
                        value={customerInfo.address}
                        onChange={handleInputChange}
                        required
                      />
                    </Form.Group>
                  </Col>
                </Row>
                <Form.Group className="mb-3">
                  <Form.Label>Order Notes (Optional)</Form.Label>
                  <Form.Control
                    as="textarea"
                    rows={2}
                    name="notes"
                    value={customerInfo.notes}
                    onChange={handleInputChange}
                  />
                </Form.Group>
              </Form>
              
              <h5 className="mt-4">Order Summary</h5>
              <Table responsive>
                <thead>
                  <tr>
                    <th>Product</th>
                    <th>Price</th>
                    <th>Quantity</th>
                    <th>Total</th>
                  </tr>
                </thead>
                <tbody>
                  {cart.items.map((item) => (
                    <tr key={item.product.id}>
                      <td>{item.product.name}</td>
                      <td>${item.product.price.toFixed(2)}</td>
                      <td>{item.quantity}</td>
                      <td>${(item.product.price * item.quantity).toFixed(2)}</td>
                    </tr>
                  ))}
                </tbody>
                <tfoot>
                  <tr>
                    <th colSpan={3} className="text-end">Subtotal:</th>
                    <th>${cart.total.toFixed(2)}</th>
                  </tr>
                  <tr>
                    <th colSpan={3} className="text-end">Shipping:</th>
                    <th>Free</th>
                  </tr>
                  <tr>
                    <th colSpan={3} className="text-end">Total:</th>
                    <th>${cart.total.toFixed(2)}</th>
                  </tr>
                </tfoot>
              </Table>
              
              <h5 className="mt-4">Payment Method</h5>
              <Card className="p-3">
                <Form.Check
                  type="radio"
                  id="payment-on-arrival"
                  name="paymentMethod"
                  label="Payment on Arrival"
                  checked
                  readOnly
                />
                <small className="text-muted ms-4">
                  Pay with cash or card when your order is delivered.
                </small>
              </Card>
            </>
          ) : (
            <div className="text-center p-4">
              <div className="mb-4">
                <i className="bi bi-check-circle-fill text-success" style={{ fontSize: '4rem' }}></i>
              </div>
              <h4>Thank you for your order!</h4>
              <p>Your order has been placed successfully.</p>
              <div className="border p-3 mb-3 text-start">
                <h5>Order Details</h5>
                <p><strong>Order Number:</strong> {orderNumber}</p>
                <p><strong>Date:</strong> {new Date().toLocaleDateString()}</p>
                <p><strong>Payment Method:</strong> Payment on Arrival</p>
                <p><strong>Total Amount:</strong> ${cart.total.toFixed(2)}</p>
              </div>
              <p>A confirmation email has been sent to {customerInfo.email}</p>
              <div className="alert alert-info mt-3">
                <i className="bi bi-info-circle me-2"></i>
                Your receipt has been downloaded as a PDF. Please keep it for your records and present it at the time of delivery.
              </div>
              <Button 
                variant="outline-primary" 
                className="mt-3"
                onClick={() => generateOrderPDF(orderNumber)}
              >
                <i className="bi bi-download me-2"></i> Download Receipt Again
              </Button>
            </div>
          )}
        </Modal.Body>
        <Modal.Footer>
          {!orderPlaced ? (
            <>
              <Button variant="secondary" onClick={handleCloseModal}>
                Cancel
              </Button>
              <Button 
                variant="primary" 
                onClick={handlePlaceOrder}
                disabled={!customerInfo.name || !customerInfo.email || !customerInfo.address || !customerInfo.phone}
              >
                <i className="bi bi-file-earmark-pdf me-2"></i> Place Order & Download Receipt
              </Button>
            </>
          ) : (
            <Button variant="primary" onClick={handleCloseModal}>
              Close
            </Button>
          )}
        </Modal.Footer>
      </Modal>
    </Container>
  );
};

export default Cart;