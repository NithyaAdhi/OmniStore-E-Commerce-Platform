# OmniStore E-Commerce Platform Documentation

## Project Overview
OmniStore is a multitenancy e-commerce platform allowing store owners to manage their online shops while providing customers with a seamless shopping experience. This document contains comprehensive technical details about the project architecture, implementation, and key features.

## System Architecture

### Frontend
- **Framework**: React.js
- **UI Library**: React Bootstrap for responsive design
- **State Management**: Context API and useReducer hooks
- **Routing**: React Router for navigation
- **HTTP Client**: Axios for API communication
- **PDF Generation**: jsPDF for order receipts

### Backend
- **Framework**: ASP.NET Core Web API (.NET 9)
- **Authentication**: JWT (JSON Web Token)
- **ORM**: Entity Framework Core
- **Database**: SQL Server
- **API Security**: CORS configuration for cross-origin requests

## Frontend Architecture Details

### Authentication System
The authentication system is implemented using React Context API in `AuthContext.js`. It provides:

- User registration functionality
- Login with JWT token storage
- Logout capabilities
- Error handling and state management
- Protected routes using higher-order components

```jsx
// Example of AuthContext implementation
import React, { createContext, useReducer, useCallback } from 'react';
import apiService from '../services/apiService';

export const AuthContext = createContext();

const authReducer = (state, action) => {
  switch (action.type) {
    case 'LOGIN':
      return { ...state, isAuthenticated: true, user: action.payload, error: null };
    case 'LOGOUT':
      return { ...state, isAuthenticated: false, user: null };
    case 'AUTH_ERROR':
      return { ...state, error: action.payload };
    case 'CLEAR_ERROR':
      return { ...state, error: null };
    default:
      return state;
  }
};

export const AuthProvider = ({ children }) => {
  const initialState = {
    isAuthenticated: false,
    user: null,
    error: null
  };

  const [state, dispatch] = useReducer(authReducer, initialState);

  // Using useCallback to prevent infinite rendering loops
  const login = useCallback(async (credentials) => {
    try {
      const response = await apiService.post('/auth/login', credentials);
      localStorage.setItem('token', response.data.token);
      dispatch({ type: 'LOGIN', payload: response.data.user });
    } catch (error) {
      dispatch({ type: 'AUTH_ERROR', payload: error.response?.data?.message || 'Login failed' });
    }
  }, []);

  const register = useCallback(async (userData) => {
    try {
      const response = await apiService.post('/auth/register', userData);
      localStorage.setItem('token', response.data.token);
      dispatch({ type: 'LOGIN', payload: response.data.user });
    } catch (error) {
      dispatch({ type: 'AUTH_ERROR', payload: error.response?.data?.message || 'Registration failed' });
    }
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem('token');
    dispatch({ type: 'LOGOUT' });
  }, []);

  const clearError = useCallback(() => {
    dispatch({ type: 'CLEAR_ERROR' });
  }, []);

  return (
    <AuthContext.Provider value={{ 
      ...state, 
      login, 
      register, 
      logout, 
      clearError 
    }}>
      {children}
    </AuthContext.Provider>
  );
};
```

### Shopping Cart Implementation
The shopping cart is implemented using Context API and localStorage for persistence:

- Cart state management with useReducer
- Add/remove/update cart items functionality
- Cart total calculation
- Persistence across page refreshes using localStorage
- Checkout process integration

```jsx
// Example of CartContext implementation
import React, { createContext, useReducer, useEffect } from 'react';

export const CartContext = createContext();

const cartReducer = (state, action) => {
  switch (action.type) {
    case 'ADD_ITEM':
      // Add item logic
    case 'REMOVE_ITEM':
      // Remove item logic
    case 'UPDATE_QUANTITY':
      // Update quantity logic
    case 'CLEAR_CART':
      return { ...state, items: [], total: 0 };
    default:
      return state;
  }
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
      const parsedCart = JSON.parse(savedCart);
      // Initialize state with saved cart
    }
  }, []);

  // Save cart to localStorage whenever it changes
  useEffect(() => {
    localStorage.setItem('cart', JSON.stringify({ items: state.items, total: state.total }));
  }, [state.items, state.total]);

  // Cart operations like addToCart, removeFromCart, etc.

  return (
    <CartContext.Provider value={{ 
      ...state,
      // Cart operations
    }}>
      {children}
    </CartContext.Provider>
  );
};
```

### Checkout Process
The checkout process in `Cart.js` includes:

- Order summary display
- Payment method selection including "Payment on Arrival"
- PDF receipt generation using jsPDF
- Order confirmation display

```jsx
// Example of PDF generation function in Cart.js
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
  doc.text(`Payment Method: ${order.paymentMethod}`, 20, yPos);
  
  // Add footer
  doc.setFontSize(10);
  doc.text('Thank you for shopping with OmniStore!', 105, 270, { align: 'center' });
  
  // Save the PDF
  doc.save(`OmniStore_Order_${order.id}.pdf`);
};
```

### API Integration
Frontend communicates with the backend through a dedicated API service:

```jsx
// Example of apiService.js
import axios from 'axios';

const API_BASE_URL = 'http://localhost:5000/api';

const apiService = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json'
  }
});

// Add interceptor to include auth token in requests
apiService.interceptors.request.use(
  config => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  error => {
    return Promise.reject(error);
  }
);

// Add response interceptor for global error handling
apiService.interceptors.response.use(
  response => response,
  error => {
    // Handle unauthorized errors (401)
    if (error.response && error.response.status === 401) {
      localStorage.removeItem('token');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export default apiService;
```

## Backend Integration

### CORS Configuration
The backend is configured to accept requests from the frontend origin in `Program.cs`:

```csharp
// CORS configuration in Program.cs
builder.Services.AddCors(options =>
{
    options.AddPolicy("AllowFrontend", policy =>
    {
        policy.WithOrigins("http://localhost:3000")
              .AllowAnyHeader()
              .AllowAnyMethod();
    });
});

// Using the CORS policy in the request pipeline
app.UseCors("AllowFrontend");
```

### Authentication Flow
1. User submits login credentials to frontend
2. Frontend sends credentials to backend API
3. Backend validates credentials and generates JWT token
4. Token is returned to frontend and stored in localStorage
5. Subsequent requests include token in Authorization header
6. Backend validates token for protected endpoints

## Common Issues and Fixes

### React "Maximum Update Depth Exceeded" Error
This error occurred due to functions being recreated on each render in the dependency arrays of useEffect hooks. 

**Solution**: Applied `useCallback` to functions in the `AuthContext.js` to prevent function recreation on each render.

### CORS Policy Blocking Requests
Frontend requests to backend were blocked by CORS policy.

**Solution**: Updated the CORS configuration in `Program.cs` to allow requests from the frontend origin.

## Testing

### Frontend Testing
- Unit tests for components using Jest and React Testing Library
- Integration tests for user flows
- Mock API responses for predictable test outcomes

### Backend Testing
- Unit tests for controllers and services
- Integration tests for database operations
- API endpoint tests with test authentication

## Deployment Considerations

### Frontend Deployment
- Build optimization for production
- Environment variable configuration
- Static file hosting options (Netlify, Vercel, AWS S3)

### Backend Deployment
- Azure App Service or AWS Elastic Beanstalk
- Database connection string configuration
- CORS settings for production domains
- SSL/TLS certificate implementation

## Security Considerations
- JWT token expiration and refresh strategy
- Input validation on both frontend and backend
- Protection against common vulnerabilities (XSS, CSRF)
- Secure storage of sensitive data

## Future Enhancements
- Integration with payment gateways
- Advanced search functionality
- Product recommendations
- Mobile app development
- Analytics dashboard for store owners