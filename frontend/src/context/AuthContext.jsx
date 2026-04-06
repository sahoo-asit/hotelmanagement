import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { authAPI } from '../lib/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const loadUser = useCallback(async () => {
    const token = localStorage.getItem('token');
    if (!token) {
      // Check for customer session (no token, just local storage)
      const customerData = localStorage.getItem('customer');
      if (customerData) {
        try {
          setUser(JSON.parse(customerData));
        } catch {
          localStorage.removeItem('customer');
        }
      }
      setLoading(false);
      return;
    }
    try {
      const { data } = await authAPI.me();
      setUser(data.user);
    } catch {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadUser();
  }, [loadUser]);

  // Staff login - phone + password
  const login = async (phone, password) => {
    const { data } = await authAPI.login({ phone, password });
    localStorage.setItem('token', data.token);
    localStorage.setItem('user', JSON.stringify(data.user));
    setUser(data.user);
    return data.user;
  };

  // Customer login - just phone + optional name (no password, no OTP)
  const loginCustomer = async (phone, name = null) => {
    try {
      // Try to find/create customer via API
      const { data } = await authAPI.customerLogin({ phone, name });
      
      if (data.isNew && !name) {
        // New user, need name
        return { isNew: true, user: null };
      }
      
      // Save customer session locally (no JWT for customers)
      const customerUser = {
        id: data.user?.id || `customer_${phone}`,
        name: data.user?.name || name,
        phone: phone,
        role: 'CUSTOMER',
        isCustomer: true,
      };
      
      localStorage.setItem('customer', JSON.stringify(customerUser));
      setUser(customerUser);
      
      return { isNew: false, user: customerUser };
    } catch (err) {
      // If API fails, create local customer session (offline support)
      if (name) {
        const customerUser = {
          id: `customer_${phone}`,
          name: name,
          phone: phone,
          role: 'CUSTOMER',
          isCustomer: true,
        };
        localStorage.setItem('customer', JSON.stringify(customerUser));
        setUser(customerUser);
        return { isNew: false, user: customerUser };
      }
      // No name provided, assume new user
      return { isNew: true, user: null };
    }
  };

  const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    localStorage.removeItem('customer');
    setUser(null);
  };

  const isAdmin = user?.role === 'ADMIN';
  const isOwner = user?.role === 'OWNER';
  const isManager = user?.role === 'MANAGER';
  const isCustomer = user?.role === 'CUSTOMER' || user?.isCustomer;
  const isStaff = isAdmin || isOwner || isManager;

  return (
    <AuthContext.Provider value={{ 
      user, 
      loading, 
      login, 
      loginCustomer,
      logout, 
      isAdmin, 
      isOwner, 
      isManager, 
      isCustomer,
      isStaff,
      loadUser 
    }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
};
