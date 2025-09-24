import axios from 'axios';

class ApiService {
  constructor() {
    console.log('API Base URL:', process.env.REACT_APP_API_BASE_URL);
    this.api = axios.create({
      baseURL: process.env.REACT_APP_API_BASE_URL,
      headers: {
        'Content-Type': 'application/json',
      },
    });

    // Add request interceptor to include auth token
    this.api.interceptors.request.use((config) => {
      const token = localStorage.getItem('token');
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
      return config;
    });

    // Add response interceptor to handle auth errors
    this.api.interceptors.response.use(
      (response) => response,
      (error) => {
        if (error.response?.status === 401) {
          localStorage.removeItem('token');
          localStorage.removeItem('user');
          localStorage.removeItem('tenant');
          window.location.href = '/login';
        }
        return Promise.reject(error);
      }
    );
  }

  // Authentication endpoints
  async login(loginData) {
    const response = await this.api.post('/auth/login', loginData);
    return response.data;
  }

  async register(registerData) {
    console.log('Sending registration data:', registerData);
    const response = await this.api.post('/auth/register', registerData);
    return response.data;
  }

  async getCurrentUser() {
    const response = await this.api.get('/auth/me');
    return response.data;
  }

  // Product endpoints
  async getProducts() {
    const response = await this.api.get('/products');
    return response.data;
  }

  async getProduct(id) {
    const response = await this.api.get(`/products/${id}`);
    return response.data;
  }

  async createProduct(productData) {
    const response = await this.api.post('/products', productData);
    return response.data;
  }

  async updateProduct(id, productData) {
    const response = await this.api.put(`/products/${id}`, productData);
    return response.data;
  }

  async deleteProduct(id) {
    await this.api.delete(`/products/${id}`);
  }

  // Tenant endpoints
  async getCurrentTenant() {
    const response = await this.api.get('/tenants/me');
    return response.data;
  }

  async updateCurrentTenant(tenantData) {
    const response = await this.api.put('/tenants/me', tenantData);
    return response.data;
  }

  async getTenantBySlug(urlSlug) {
    const response = await this.api.get(`/tenants/by-slug/${urlSlug}`);
    return response.data;
  }

  async checkUrlSlugAvailability(urlSlug) {
    const response = await this.api.get(`/tenants/check-slug/${urlSlug}`);
    return response.data;
  }

  // Public endpoints (no authentication required)
  async getPublicStoreProducts(urlSlug) {
    const response = await this.api.get(`/public/stores/${urlSlug}/products`);
    return response.data;
  }

  async getPublicStoreProduct(urlSlug, productId) {
    const response = await this.api.get(`/public/stores/${urlSlug}/products/${productId}`);
    return response.data;
  }

  async getPublicStoreInfo(urlSlug) {
    const response = await this.api.get(`/public/stores/${urlSlug}`);
    return response.data;
  }
}

export const apiService = new ApiService();