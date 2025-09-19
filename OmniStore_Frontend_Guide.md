# OmniStore Frontend Implementation Guide

## Frontend Architecture Overview

This document provides detailed information about the frontend implementation of the OmniStore e-commerce platform.

## Project Setup

### Prerequisites
- Node.js (v16.x or higher)
- npm (v8.x or higher)

### Installation
```bash
# Clone the repository
git clone <repository-url>

# Navigate to frontend directory
cd frontend

# Install dependencies
npm install

# Install PDF generation library
npm install --save jspdf
```

### Running the Application
```bash
# Start the development server
npm start

# The application will be available at http://localhost:3000
```

## Project Structure

```
frontend/
├── public/
│   ├── index.html
│   ├── favicon.ico
│   └── ...
├── src/
│   ├── components/
│   │   ├── auth/
│   │   │   ├── Login.js
│   │   │   └── Register.js
│   │   ├── cart/
│   │   │   ├── Cart.js
│   │   │   └── CartItem.js
│   │   ├── layout/
│   │   │   ├── Header.js
│   │   │   ├── Footer.js
│   │   │   └── Navbar.js
│   │   ├── products/
│   │   │   ├── ProductList.js
│   │   │   └── ProductDetail.js
│   │   └── ...
│   ├── contexts/
│   │   ├── AuthContext.js
│   │   └── CartContext.js
│   ├── services/
│   │   └── apiService.js
│   ├── utils/
│   │   └── helpers.js
│   ├── App.js
│   ├── index.js
│   └── ...
├── package.json
└── README.md
```

## Key Components and Features

### Authentication Components

#### Login.js
```jsx
import React, { useState, useContext } from 'react';
import { Form, Button, Alert } from 'react-bootstrap';
import { AuthContext } from '../../contexts/AuthContext';

const Login = () => {
  const [credentials, setCredentials] = useState({ email: '', password: '' });
  const { login, error, clearError } = useContext(AuthContext);

  const handleChange = (e) => {
    setCredentials({ ...credentials, [e.target.name]: e.target.value });
    if (error) clearError();
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    await login(credentials);
  };

  return (
    <div className="login-container">
      <h2>Login</h2>
      {error && <Alert variant="danger">{error}</Alert>}
      <Form onSubmit={handleSubmit}>
        <Form.Group className="mb-3">
          <Form.Label>Email</Form.Label>
          <Form.Control
            type="email"
            name="email"
            value={credentials.email}
            onChange={handleChange}
            required
          />
        </Form.Group>
        <Form.Group className="mb-3">
          <Form.Label>Password</Form.Label>
          <Form.Control
            type="password"
            name="password"
            value={credentials.password}
            onChange={handleChange}
            required
          />
        </Form.Group>
        <Button variant="primary" type="submit">
          Login
        </Button>
      </Form>
    </div>
  );
};

export default Login;
```

#### Register.js
```jsx
import React, { useState, useContext } from 'react';
import { Form, Button, Alert } from 'react-bootstrap';
import { AuthContext } from '../../contexts/AuthContext';

const Register = () => {
  const [userData, setUserData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: ''
  });
  const [passwordError, setPasswordError] = useState('');
  const { register, error, clearError } = useContext(AuthContext);

  const handleChange = (e) => {
    setUserData({ ...userData, [e.target.name]: e.target.value });
    if (error) clearError();
    if (e.target.name === 'confirmPassword' || e.target.name === 'password') {
      setPasswordError('');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (userData.password !== userData.confirmPassword) {
      setPasswordError('Passwords do not match');
      return;
    }
    
    const { confirmPassword, ...registrationData } = userData;
    await register(registrationData);
  };

  return (
    <div className="register-container">
      <h2>Register</h2>
      {error && <Alert variant="danger">{error}</Alert>}
      {passwordError && <Alert variant="danger">{passwordError}</Alert>}
      <Form onSubmit={handleSubmit}>
        <Form.Group className="mb-3">
          <Form.Label>Name</Form.Label>
          <Form.Control
            type="text"
            name="name"
            value={userData.name}
            onChange={handleChange}
            required
          />
        </Form.Group>
        <Form.Group className="mb-3">
          <Form.Label>Email</Form.Label>
          <Form.Control
            type="email"
            name="email"
            value={userData.email}
            onChange={handleChange}
            required
          />
        </Form.Group>
        <Form.Group className="mb-3">
          <Form.Label>Password</Form.Label>
          <Form.Control
            type="password"
            name="password"
            value={userData.password}
            onChange={handleChange}
            required
            minLength="6"
          />
        </Form.Group>
        <Form.Group className="mb-3">
          <Form.Label>Confirm Password</Form.Label>
          <Form.Control
            type="password"
            name="confirmPassword"
            value={userData.confirmPassword}
            onChange={handleChange}
            required
            minLength="6"
          />
        </Form.Group>
        <Button variant="primary" type="submit">
          Register
        </Button>
      </Form>
    </div>
  );
};

export default Register;
```

### Shopping Cart Components

#### Cart.js
```jsx
import React, { useState, useContext } from 'react';
import { Button, Table, Modal, Form } from 'react-bootstrap';
import { CartContext } from '../../contexts/CartContext';
import { AuthContext } from '../../contexts/AuthContext';
import CartItem from './CartItem';
import { jsPDF } from 'jspdf';
import apiService from '../../services/apiService';

const Cart = () => {
  const { items, total, removeFromCart, updateQuantity, clearCart } = useContext(CartContext);
  const { user, isAuthenticated } = useContext(AuthContext);
  const [showCheckoutModal, setShowCheckoutModal] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState('payment_on_arrival');
  const [shippingAddress, setShippingAddress] = useState('');
  const [orderPlaced, setOrderPlaced] = useState(false);
  const [orderId, setOrderId] = useState(null);

  const handleClose = () => {
    setShowCheckoutModal(false);
    if (orderPlaced) {
      clearCart();
      setOrderPlaced(false);
    }
  };

  const handleShow = () => {
    if (isAuthenticated) {
      setShowCheckoutModal(true);
    } else {
      // Redirect to login or show message
      alert('Please login to checkout');
    }
  };

  const handlePlaceOrder = async () => {
    try {
      // Create order object
      const order = {
        items: items.map(item => ({
          productId: item.id,
          quantity: item.quantity,
          price: item.price
        })),
        total,
        paymentMethod,
        shippingAddress
      };

      // Send order to backend
      const response = await apiService.post('/orders', order);
      
      // Generate PDF receipt
      generateOrderPDF({
        id: response.data.orderId,
        items,
        total,
        paymentMethod,
        customer: { name: user.name }
      });

      setOrderId(response.data.orderId);
      setOrderPlaced(true);
    } catch (error) {
      console.error('Error placing order:', error);
      alert('Failed to place order. Please try again.');
    }
  };

  const generateOrderPDF = (order) => {
    const doc = new jsPDF();
    
    // Add header
    doc.setFontSize(20);
    doc.text('OmniStore - Order Receipt', 105, 20, { align: 'center' });
    
    // Add order details
    doc.setFontSize(12);
    doc.text(`Order #: ${order.id}`, 20, 40);
    doc.text(`Date: ${new Date().toLocaleDateString()}`, 20, 50);
    doc.text(`Customer: ${order.customer.name}`, 20, 60);
    
    // Add item table
    let yPos = 80;
    doc.text('Item', 20, yPos);
    doc.text('Qty', 100, yPos);
    doc.text('Price', 130, yPos);
    doc.text('Total', 160, yPos);
    
    // Add line
    yPos += 5;
    doc.line(20, yPos, 190, yPos);
    yPos += 10;
    
    // Add items
    order.items.forEach(item => {
      doc.text(item.name, 20, yPos);
      doc.text(item.quantity.toString(), 100, yPos);
      doc.text(`$${item.price.toFixed(2)}`, 130, yPos);
      doc.text(`$${(item.price * item.quantity).toFixed(2)}`, 160, yPos);
      yPos += 10;
    });
    
    // Add total
    yPos += 5;
    doc.line(20, yPos, 190, yPos);
    yPos += 10;
    doc.setFont('helvetica', 'bold');
    doc.text('Total:', 130, yPos);
    doc.text(`$${order.total.toFixed(2)}`, 160, yPos);
    
    // Add payment info
    yPos += 20;
    doc.setFont('helvetica', 'normal');
    doc.text(`Payment Method: ${order.paymentMethod === 'payment_on_arrival' ? 'Payment on Arrival' : order.paymentMethod}`, 20, yPos);
    
    // Add footer
    doc.setFontSize(10);
    doc.text('Thank you for shopping with OmniStore!', 105, 270, { align: 'center' });
    
    // Save the PDF
    doc.save(`OmniStore_Order_${order.id}.pdf`);
  };

  return (
    <div className="cart-container">
      <h2>Your Shopping Cart</h2>
      
      {items.length === 0 ? (
        <p>Your cart is empty</p>
      ) : (
        <>
          <Table striped bordered hover>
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
              {items.map(item => (
                <CartItem 
                  key={item.id} 
                  item={item} 
                  onRemove={removeFromCart} 
                  onUpdateQuantity={updateQuantity} 
                />
              ))}
            </tbody>
            <tfoot>
              <tr>
                <td colSpan="3" className="text-end"><strong>Total:</strong></td>
                <td><strong>${total.toFixed(2)}</strong></td>
                <td></td>
              </tr>
            </tfoot>
          </Table>
          
          <div className="d-flex justify-content-end">
            <Button variant="danger" className="me-2" onClick={clearCart}>
              Clear Cart
            </Button>
            <Button variant="primary" onClick={handleShow}>
              Proceed to Checkout
            </Button>
          </div>
        </>
      )}

      {/* Checkout Modal */}
      <Modal show={showCheckoutModal} onHide={handleClose} size="lg">
        <Modal.Header closeButton>
          <Modal.Title>
            {orderPlaced ? 'Order Confirmation' : 'Checkout'}
          </Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {orderPlaced ? (
            <div className="text-center">
              <h4>Thank you for your order!</h4>
              <p>Your order #{orderId} has been placed successfully.</p>
              <p>A PDF receipt has been generated and downloaded to your device.</p>
              <p>You will receive a confirmation email shortly.</p>
            </div>
          ) : (
            <>
              <h5>Order Summary</h5>
              <Table>
                <thead>
                  <tr>
                    <th>Product</th>
                    <th>Quantity</th>
                    <th>Price</th>
                  </tr>
                </thead>
                <tbody>
                  {items.map(item => (
                    <tr key={item.id}>
                      <td>{item.name}</td>
                      <td>{item.quantity}</td>
                      <td>${(item.price * item.quantity).toFixed(2)}</td>
                    </tr>
                  ))}
                </tbody>
                <tfoot>
                  <tr>
                    <td colSpan="2" className="text-end"><strong>Total:</strong></td>
                    <td><strong>${total.toFixed(2)}</strong></td>
                  </tr>
                </tfoot>
              </Table>
              
              <Form>
                <Form.Group className="mb-3">
                  <Form.Label>Shipping Address</Form.Label>
                  <Form.Control 
                    as="textarea" 
                    rows={3} 
                    value={shippingAddress}
                    onChange={(e) => setShippingAddress(e.target.value)}
                    required
                  />
                </Form.Group>
                
                <Form.Group className="mb-3">
                  <Form.Label>Payment Method</Form.Label>
                  <Form.Select 
                    value={paymentMethod}
                    onChange={(e) => setPaymentMethod(e.target.value)}
                  >
                    <option value="payment_on_arrival">Payment on Arrival</option>
                    <option value="credit_card" disabled>Credit Card (Coming Soon)</option>
                    <option value="paypal" disabled>PayPal (Coming Soon)</option>
                  </Form.Select>
                </Form.Group>
              </Form>
            </>
          )}
        </Modal.Body>
        <Modal.Footer>
          {orderPlaced ? (
            <Button variant="primary" onClick={handleClose}>
              Continue Shopping
            </Button>
          ) : (
            <>
              <Button variant="secondary" onClick={handleClose}>
                Cancel
              </Button>
              <Button 
                variant="primary" 
                onClick={handlePlaceOrder}
                disabled={!shippingAddress}
              >
                Place Order
              </Button>
            </>
          )}
        </Modal.Footer>
      </Modal>
    </div>
  );
};

export default Cart;
```

#### CartItem.js
```jsx
import React from 'react';
import { Button } from 'react-bootstrap';

const CartItem = ({ item, onRemove, onUpdateQuantity }) => {
  const handleQuantityChange = (e) => {
    const newQuantity = parseInt(e.target.value);
    if (newQuantity > 0) {
      onUpdateQuantity(item.id, newQuantity);
    }
  };

  return (
    <tr>
      <td>{item.name}</td>
      <td>${item.price.toFixed(2)}</td>
      <td>
        <input
          type="number"
          min="1"
          value={item.quantity}
          onChange={handleQuantityChange}
          className="form-control quantity-input"
        />
      </td>
      <td>${(item.price * item.quantity).toFixed(2)}</td>
      <td>
        <Button variant="danger" size="sm" onClick={() => onRemove(item.id)}>
          Remove
        </Button>
      </td>
    </tr>
  );
};

export default CartItem;
```

### Context Implementation

#### CartContext.js (Complete Implementation)
```jsx
import React, { createContext, useReducer, useEffect } from 'react';

export const CartContext = createContext();

// Cart reducer for managing cart state
const cartReducer = (state, action) => {
  switch (action.type) {
    case 'ADD_ITEM': {
      const existingItem = state.items.find(item => item.id === action.payload.id);
      
      if (existingItem) {
        // Update quantity if item already exists
        const updatedItems = state.items.map(item => 
          item.id === action.payload.id 
            ? { ...item, quantity: item.quantity + action.payload.quantity } 
            : item
        );
        
        return {
          ...state,
          items: updatedItems,
          total: calculateTotal(updatedItems)
        };
      } else {
        // Add new item
        const newItems = [...state.items, action.payload];
        return {
          ...state,
          items: newItems,
          total: calculateTotal(newItems)
        };
      }
    }
    
    case 'REMOVE_ITEM': {
      const updatedItems = state.items.filter(item => item.id !== action.payload);
      return {
        ...state,
        items: updatedItems,
        total: calculateTotal(updatedItems)
      };
    }
    
    case 'UPDATE_QUANTITY': {
      const updatedItems = state.items.map(item => 
        item.id === action.payload.id 
          ? { ...item, quantity: action.payload.quantity } 
          : item
      );
      
      return {
        ...state,
        items: updatedItems,
        total: calculateTotal(updatedItems)
      };
    }
    
    case 'CLEAR_CART':
      return {
        ...state,
        items: [],
        total: 0
      };
      
    case 'LOAD_CART':
      return {
        ...state,
        items: action.payload.items,
        total: action.payload.total
      };
      
    default:
      return state;
  }
};

// Helper function to calculate cart total
const calculateTotal = (items) => {
  return items.reduce((total, item) => total + (item.price * item.quantity), 0);
};

export const CartProvider = ({ children }) => {
  const initialState = {
    items: [],
    total: 0
  };

  const [state, dispatch] = useReducer(cartReducer, initialState);

  // Load cart from localStorage on initialization
  useEffect(() => {
    const savedCart = localStorage.getItem('cart');
    if (savedCart) {
      try {
        const parsedCart = JSON.parse(savedCart);
        dispatch({ 
          type: 'LOAD_CART', 
          payload: {
            items: parsedCart.items || [],
            total: parsedCart.total || 0
          }
        });
      } catch (error) {
        console.error('Error loading cart from localStorage:', error);
        localStorage.removeItem('cart');
      }
    }
  }, []);

  // Save cart to localStorage whenever it changes
  useEffect(() => {
    localStorage.setItem('cart', JSON.stringify({ 
      items: state.items, 
      total: state.total 
    }));
  }, [state.items, state.total]);

  // Cart operations
  const addToCart = (product, quantity = 1) => {
    dispatch({
      type: 'ADD_ITEM',
      payload: {
        id: product.id,
        name: product.name,
        price: product.price,
        image: product.image,
        quantity
      }
    });
  };

  const removeFromCart = (productId) => {
    dispatch({
      type: 'REMOVE_ITEM',
      payload: productId
    });
  };

  const updateQuantity = (productId, quantity) => {
    dispatch({
      type: 'UPDATE_QUANTITY',
      payload: {
        id: productId,
        quantity
      }
    });
  };

  const clearCart = () => {
    dispatch({ type: 'CLEAR_CART' });
  };

  return (
    <CartContext.Provider value={{ 
      ...state,
      addToCart,
      removeFromCart,
      updateQuantity,
      clearCart
    }}>
      {children}
    </CartContext.Provider>
  );
};
```

### Routes Setup in App.js
```jsx
import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Container } from 'react-bootstrap';
import { AuthProvider } from './contexts/AuthContext';
import { CartProvider } from './contexts/CartContext';
import Header from './components/layout/Header';
import Footer from './components/layout/Footer';
import Home from './components/Home';
import ProductList from './components/products/ProductList';
import ProductDetail from './components/products/ProductDetail';
import Login from './components/auth/Login';
import Register from './components/auth/Register';
import Cart from './components/cart/Cart';
import Profile from './components/profile/Profile';
import ProtectedRoute from './components/auth/ProtectedRoute';
import 'bootstrap/dist/css/bootstrap.min.css';
import './App.css';

// ProtectedRoute component
const ProtectedRouteWrapper = ({ children }) => {
  const { isAuthenticated } = useContext(AuthContext);
  return isAuthenticated ? children : <Navigate to="/login" />;
};

function App() {
  return (
    <Router>
      <AuthProvider>
        <CartProvider>
          <div className="app-container">
            <Header />
            <Container className="main-content">
              <Routes>
                <Route path="/" element={<Home />} />
                <Route path="/products" element={<ProductList />} />
                <Route path="/products/:id" element={<ProductDetail />} />
                <Route path="/login" element={<Login />} />
                <Route path="/register" element={<Register />} />
                <Route path="/cart" element={<Cart />} />
                <Route 
                  path="/profile" 
                  element={
                    <ProtectedRouteWrapper>
                      <Profile />
                    </ProtectedRouteWrapper>
                  } 
                />
                <Route path="*" element={<Navigate to="/" />} />
              </Routes>
            </Container>
            <Footer />
          </div>
        </CartProvider>
      </AuthProvider>
    </Router>
  );
}

export default App;
```

## Additional Frontend Components

### Product Components

#### ProductList.js
```jsx
import React, { useState, useEffect, useContext } from 'react';
import { Row, Col, Card, Button, Form } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import { CartContext } from '../../contexts/CartContext';
import apiService from '../../services/apiService';

const ProductList = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [categories, setCategories] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState('');
  
  const { addToCart } = useContext(CartContext);

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        setLoading(true);
        const response = await apiService.get('/products', {
          params: {
            search: searchTerm,
            category: selectedCategory
          }
        });
        setProducts(response.data);
        setError(null);
      } catch (err) {
        setError('Failed to fetch products');
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
  }, [searchTerm, selectedCategory]);

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const response = await apiService.get('/categories');
        setCategories(response.data);
      } catch (err) {
        console.error('Failed to fetch categories:', err);
      }
    };

    fetchCategories();
  }, []);

  const handleAddToCart = (product) => {
    addToCart(product);
  };

  if (loading) return <div>Loading products...</div>;
  if (error) return <div className="text-danger">{error}</div>;

  return (
    <div className="product-list-container">
      <h2>Products</h2>
      
      <div className="mb-4 filter-section">
        <Row>
          <Col md={6}>
            <Form.Group>
              <Form.Control
                type="text"
                placeholder="Search products..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </Form.Group>
          </Col>
          <Col md={6}>
            <Form.Group>
              <Form.Select
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
              >
                <option value="">All Categories</option>
                {categories.map(category => (
                  <option key={category.id} value={category.id}>
                    {category.name}
                  </option>
                ))}
              </Form.Select>
            </Form.Group>
          </Col>
        </Row>
      </div>
      
      <Row>
        {products.length === 0 ? (
          <Col>
            <p>No products found.</p>
          </Col>
        ) : (
          products.map(product => (
            <Col key={product.id} sm={12} md={6} lg={4} xl={3} className="mb-4">
              <Card className="h-100 product-card">
                <Card.Img 
                  variant="top" 
                  src={product.imageUrl || 'https://via.placeholder.com/150'} 
                  alt={product.name}
                />
                <Card.Body className="d-flex flex-column">
                  <Card.Title>{product.name}</Card.Title>
                  <Card.Text className="text-muted mb-2">
                    {product.categoryName}
                  </Card.Text>
                  <Card.Text className="product-description">
                    {product.description.length > 100 
                      ? `${product.description.substring(0, 100)}...` 
                      : product.description}
                  </Card.Text>
                  <div className="mt-auto">
                    <div className="d-flex justify-content-between align-items-center">
                      <span className="product-price">${product.price.toFixed(2)}</span>
                      <Button 
                        variant="outline-primary" 
                        size="sm"
                        onClick={() => handleAddToCart(product)}
                      >
                        Add to Cart
                      </Button>
                    </div>
                    <Link 
                      to={`/products/${product.id}`} 
                      className="btn btn-link mt-2 w-100"
                    >
                      View Details
                    </Link>
                  </div>
                </Card.Body>
              </Card>
            </Col>
          ))
        )}
      </Row>
    </div>
  );
};

export default ProductList;
```

#### ProductDetail.js
```jsx
import React, { useState, useEffect, useContext } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Row, Col, Button, Image, ListGroup, Form } from 'react-bootstrap';
import { CartContext } from '../../contexts/CartContext';
import apiService from '../../services/apiService';

const ProductDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [quantity, setQuantity] = useState(1);
  
  const { addToCart } = useContext(CartContext);

  useEffect(() => {
    const fetchProduct = async () => {
      try {
        setLoading(true);
        const response = await apiService.get(`/products/${id}`);
        setProduct(response.data);
        setError(null);
      } catch (err) {
        setError('Failed to fetch product details');
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchProduct();
  }, [id]);

  const handleAddToCart = () => {
    if (product) {
      addToCart(product, quantity);
      navigate('/cart');
    }
  };

  if (loading) return <div>Loading product details...</div>;
  if (error) return <div className="text-danger">{error}</div>;
  if (!product) return <div>Product not found</div>;

  return (
    <div className="product-detail-container">
      <Button 
        className="mb-3" 
        variant="outline-secondary"
        onClick={() => navigate(-1)}
      >
        &larr; Back
      </Button>
      
      <Row>
        <Col md={6}>
          <Image 
            src={product.imageUrl || 'https://via.placeholder.com/400'} 
            alt={product.name}
            fluid
            className="product-detail-image"
          />
        </Col>
        <Col md={6}>
          <h2>{product.name}</h2>
          <p className="text-muted">{product.categoryName}</p>
          
          <ListGroup variant="flush" className="mb-4">
            <ListGroup.Item>
              <strong>Price:</strong> ${product.price.toFixed(2)}
            </ListGroup.Item>
            {product.discount > 0 && (
              <ListGroup.Item className="text-success">
                <strong>Discount:</strong> {product.discount}% off
              </ListGroup.Item>
            )}
            <ListGroup.Item>
              <strong>Availability:</strong> {product.inStock ? 'In Stock' : 'Out of Stock'}
            </ListGroup.Item>
          </ListGroup>
          
          <div className="product-description mb-4">
            <h5>Description</h5>
            <p>{product.description}</p>
          </div>
          
          {product.inStock && (
            <div className="add-to-cart-section">
              <Row className="align-items-center">
                <Col xs={4}>
                  <Form.Group>
                    <Form.Label>Quantity</Form.Label>
                    <Form.Control
                      type="number"
                      min="1"
                      value={quantity}
                      onChange={(e) => setQuantity(parseInt(e.target.value))}
                    />
                  </Form.Group>
                </Col>
                <Col xs={8}>
                  <Button 
                    variant="primary" 
                    size="lg" 
                    className="w-100 mt-4"
                    onClick={handleAddToCart}
                  >
                    Add to Cart
                  </Button>
                </Col>
              </Row>
            </div>
          )}
        </Col>
      </Row>
    </div>
  );
};

export default ProductDetail;
```

## Styling with CSS

### App.css
```css
/* Base styles */
body {
  font-family: 'Roboto', sans-serif;
  background-color: #f8f9fa;
  color: #333;
}

.app-container {
  display: flex;
  flex-direction: column;
  min-height: 100vh;
}

.main-content {
  flex: 1 0 auto;
  padding: 2rem 0;
}

/* Header and Navigation */
.navbar {
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
}

.navbar-brand {
  font-weight: 700;
  font-size: 1.5rem;
}

/* Product Cards */
.product-card {
  transition: transform 0.3s ease, box-shadow 0.3s ease;
  height: 100%;
}

.product-card:hover {
  transform: translateY(-5px);
  box-shadow: 0 10px 20px rgba(0, 0, 0, 0.1);
}

.product-card .card-img-top {
  height: 200px;
  object-fit: cover;
}

.product-price {
  font-weight: 700;
  font-size: 1.2rem;
  color: #28a745;
}

.product-description {
  color: #6c757d;
}

/* Product Detail Page */
.product-detail-image {
  border-radius: 8px;
  box-shadow: 0 4px 8px rgba(0, 0, 0, 0.1);
}

/* Cart Page */
.cart-container {
  background-color: white;
  border-radius: 8px;
  padding: 2rem;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.05);
}

.quantity-input {
  max-width: 80px;
}

/* Authentication Forms */
.login-container,
.register-container {
  max-width: 500px;
  margin: 0 auto;
  background-color: white;
  padding: 2rem;
  border-radius: 8px;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.05);
}

/* Footer */
footer {
  margin-top: auto;
  background-color: #343a40;
  color: white;
  padding: 2rem 0;
}

footer a {
  color: rgba(255, 255, 255, 0.8);
}

footer a:hover {
  color: white;
}

/* Responsive Adjustments */
@media (max-width: 768px) {
  .cart-container {
    padding: 1rem;
  }
}
```

## PDF Generation Implementation

The PDF generation functionality is implemented in the `Cart.js` component using the jsPDF library. The key functions are:

1. `handlePlaceOrder`: Creates the order object and sends it to the backend
2. `generateOrderPDF`: Creates and downloads a PDF receipt containing:
   - Order header with order ID and date
   - Customer information
   - Itemized list of products with prices
   - Order total
   - Payment method information
   - Footer with thank you message

## Common Issues and Solutions

### 1. "Maximum Update Depth Exceeded" Error
This error occurs in React when there's an infinite loop of renders, usually caused by:

- Functions being recreated on every render in dependency arrays
- State updates triggering more renders that update the same state

**Solution**: Use `useCallback` for functions that are used in dependency arrays:

```jsx
// Before - causes infinite loop
const someFunction = () => {
  // function logic
};

useEffect(() => {
  someFunction();
}, [someFunction]); // This recreates on every render!

// After - fixed with useCallback
const someFunction = useCallback(() => {
  // function logic
}, []); // Dependencies go here

useEffect(() => {
  someFunction();
}, [someFunction]); // Now stable across renders
```

### 2. CORS Policy Blocking Requests
Frontend requests to backend may be blocked by CORS policy when origins don't match.

**Symptoms**:
```
Access to XMLHttpRequest at 'http://localhost:5000/api/...' from origin 'http://localhost:3000' 
has been blocked by CORS policy: No 'Access-Control-Allow-Origin' header is present.
```

**Solution**: Update the backend CORS configuration in `Program.cs`:

```csharp
builder.Services.AddCors(options =>
{
    options.AddPolicy("AllowFrontend", policy =>
    {
        policy.WithOrigins("http://localhost:3000")
              .AllowAnyHeader()
              .AllowAnyMethod();
    });
});

// Using the CORS policy
app.UseCors("AllowFrontend");
```

## Performance Optimization Tips

1. **Memoize Components**: Use `React.memo` for components that don't need to re-render often
2. **Use Lazy Loading**: Implement `React.lazy` and `Suspense` for code splitting
3. **Optimize Images**: Use appropriate formats and sizes for product images
4. **Implement Pagination**: For product lists with many items
5. **Virtual Scrolling**: Consider using libraries like `react-window` for long lists

## Deployment Process

1. **Build the Frontend**:
   ```bash
   npm run build
   ```

2. **Configure Environment Variables**:
   - Create `.env.production` file with production API URL
   - Set `REACT_APP_API_URL=https://api.yourdomain.com`

3. **Deploy to Static Hosting**:
   - Upload build folder to services like Netlify, Vercel, AWS S3, etc.
   - Configure redirects for SPA routing

4. **Set Up Custom Domain** (optional):
   - Configure DNS settings
   - Set up SSL certificate

## Testing

### Unit Testing with Jest and React Testing Library

Example test for `CartItem.js`:

```jsx
import { render, screen, fireEvent } from '@testing-library/react';
import CartItem from './CartItem';

describe('CartItem component', () => {
  const mockItem = {
    id: 1,
    name: 'Test Product',
    price: 19.99,
    quantity: 2
  };
  
  const mockRemove = jest.fn();
  const mockUpdateQuantity = jest.fn();
  
  beforeEach(() => {
    render(
      <CartItem 
        item={mockItem} 
        onRemove={mockRemove} 
        onUpdateQuantity={mockUpdateQuantity} 
      />
    );
  });
  
  test('renders item details correctly', () => {
    expect(screen.getByText('Test Product')).toBeInTheDocument();
    expect(screen.getByText('$19.99')).toBeInTheDocument();
    expect(screen.getByDisplayValue('2')).toBeInTheDocument();
  });
  
  test('calls onRemove when remove button is clicked', () => {
    fireEvent.click(screen.getByText('Remove'));
    expect(mockRemove).toHaveBeenCalledWith(1);
  });
  
  test('calls onUpdateQuantity when quantity is changed', () => {
    const input = screen.getByDisplayValue('2');
    fireEvent.change(input, { target: { value: '3' } });
    expect(mockUpdateQuantity).toHaveBeenCalledWith(1, 3);
  });
});
```