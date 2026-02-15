const API_URL = 'http://localhost:5000/api';

const api = {
  async getServices() {
    try {
      const res = await fetch(`${API_URL}/services`);
      return res.json();
    } catch (err) {
      console.error('API Error:', err);
      return [];
    }
  },
  
  async createOrder(orderData) {
    try {
      console.log('API: Creating order with data:', orderData);
      const res = await fetch(`${API_URL}/orders`, {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify(orderData)
      });
      
      console.log('API: Create order response status:', res.status);
      const data = await res.json();
      console.log('API: Create order response data:', data);
      
      if (!res.ok || data.error) {
        console.error('API Error: Failed to create order:', data.error || res.status);
        return {error: data.error || 'Failed to create order'};
      }
      
      return data;
    } catch (err) {
      console.error('API Error:', err);
      return {error: 'Failed to create order'};
    }
  },
  
  async getOrders() {
    try {
      console.log('API: Fetching orders from', `${API_URL}/orders`);
      const res = await fetch(`${API_URL}/orders`);
      console.log('API: Response status:', res.status, 'ok:', res.ok);
      
      if (!res.ok) {
        console.error('API Error: Failed to fetch orders, status:', res.status);
        return [];
      }
      
      const data = await res.json();
      console.log('API: Raw response data:', data);
      
      // Check if response contains error
      if (data.error) {
        console.error('API Error: Server returned error:', data.error);
        return [];
      }
      
      // Ensure data is an array
      if (!Array.isArray(data)) {
        console.error('API Error: Expected array but got:', typeof data, data);
        return [];
      }
      
      console.log('API: Orders fetched successfully:', data.length, 'orders');
      return data;
    } catch (err) {
      console.error('API Error: Network or parsing error:', err);
      return [];
    }
  },
  
  async updateOrder(orderId, data) {
    try {
      const res = await fetch(`${API_URL}/orders/${orderId}`, {
        method: 'PUT',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify(data)
      });
      return res.json();
    } catch (err) {
      console.error('API Error:', err);
      return {error: 'Failed to update order'};
    }
  },
  
  async register(userData) {
    try {
      const res = await fetch(`${API_URL}/users/register`, {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify(userData)
      });
      return res.json();
    } catch (err) {
      console.error('API Error:', err);
      return {error: 'Registration failed'};
    }
  },
  
  async login(credentials) {
    try {
      const res = await fetch(`${API_URL}/users/login`, {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify(credentials)
      });
      return res.json();
    } catch (err) {
      console.error('API Error:', err);
      return {error: 'Login failed'};
    }
  },
  
  async checkAdmin(credentials) {
    try {
      const res = await fetch(`${API_URL}/users/check-admin`, {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify(credentials)
      });
      return res.json();
    } catch (err) {
      console.error('API Error:', err);
      return {error: 'Admin check failed'};
    }
  }
};
