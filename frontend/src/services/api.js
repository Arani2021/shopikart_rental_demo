import axios from 'axios';

const BASE_URL = 'http://localhost:5000/api';

// Create axios instance
const api = axios.create({
  baseURL: BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to add auth token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('userToken');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor to handle errors globally
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const message = error.response?.data?.message || 'Something went wrong';
    
    // Handle authentication errors
    if (error.response?.status === 401) {
      localStorage.removeItem('userToken');
      window.location.href = '/login';
    }

    return Promise.reject({ message });
  }
);

// ========== AUTH API FUNCTIONS ==========

// Register user
export const registerUser = async (userData) => {
  try {
    const response = await api.post('/users', userData);
    // Save token to localStorage
    if (response.data.token) {
      localStorage.setItem('userToken', response.data.token);
    }
    return response.data;
  } catch (error) {
    throw error;
  }
};

// Login user
export const loginUser = async (email, password) => {
  try {
    const response = await api.post('/users/login', { email, password });
    // Save token to localStorage
    if (response.data.token) {
      localStorage.setItem('userToken', response.data.token);
    }
    return response.data;
  } catch (error) {
    throw error;
  }
};

// Get user profile
export const getUserProfile = async () => {
  try {
    const response = await api.get('/users/profile');
    return response.data;
  } catch (error) {
    throw error;
  }
};

// Logout user
export const logoutUser = () => {
  localStorage.removeItem('userToken');
  window.location.href = '/login';
};

// ========== RENTAL PRODUCTS API FUNCTIONS ==========

// Get all rental products with filters
export const getRentalProducts = async (params) => {
  try {
    const response = await api.get('/rentals/products', { params });
    return response.data;
  } catch (error) {
    throw error;
  }
};

// Get single rental product
export const getRentalProductById = async (id) => {
  try {
    const response = await api.get(`/rentals/products/${id}`);
    return response.data;
  } catch (error) {
    throw error;
  }
};

// Create rental booking
export const createRentalBooking = async (bookingData) => {
  try {
    const response = await api.post('/rentals/bookings', bookingData);
    return response.data;
  } catch (error) {
    throw error;
  }
};

// Get user's bookings
export const getMyBookings = async () => {
  try {
    const response = await api.get('/rentals/bookings/my');
    return response.data;
  } catch (error) {
    throw error;
  }
};

// ========== RENTAL API FUNCTIONS ==========

// Create rental order
export const createRental = async (rentalData) => {
  try {
    const response = await api.post('/rentals', rentalData);
    return response.data;
  } catch (error) {
    throw error;
  }
};

// Get user's all rentals
export const getMyRentals = async () => {
  try {
    const response = await api.get('/rentals/myrentals');
    return response.data;
  } catch (error) {
    throw error;
  }
};

// Get single rental details
export const getRentalById = async (id) => {
  try {
    const response = await api.get(`/rentals/${id}`);
    return response.data;
  } catch (error) {
    throw error;
  }
};

// Update rental status (for admin)
export const updateRentalStatus = async (id, status) => {
  try {
    const response = await api.put(`/rentals/${id}/status`, { status });
    return response.data;
  } catch (error) {
    throw error;
  }
};

// Cancel rental
export const cancelRental = async (id) => {
  try {
    const response = await api.put(`/rentals/${id}/cancel`);
    return response.data;
  } catch (error) {
    throw error;
  }
};

// ========== PRODUCT API FUNCTIONS ==========

// Get all products
export const getAllProducts = async () => {
  try {
    const response = await api.get('/products');
    return response.data;
  } catch (error) {
    throw error;
  }
};

// Get product by ID
export const getProductById = async (id) => {
  try {
    const response = await api.get(`/products/${id}`);
    return response.data;
  } catch (error) {
    throw error;
  }
};

// Get products by category
export const getProductsByCategory = async (category) => {
  try {
    const response = await api.get(`/products/category/${category}`);
    return response.data;
  } catch (error) {
    throw error;
  }
};

export default api;