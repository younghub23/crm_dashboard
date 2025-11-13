import { create } from 'zustand';
import { authAPI } from '../lib/api';
import toast from 'react-hot-toast';

const useAuthStore = create((set) => ({
  user: JSON.parse(localStorage.getItem('user')) || null,
  token: localStorage.getItem('token') || null,
  isAuthenticated: !!localStorage.getItem('token'),
  isLoading: false,

  // Login
  login: async (credentials) => {
    try {
      set({ isLoading: true });
      const response = await authAPI.login(credentials);
      const { user, token } = response.data;

      localStorage.setItem('user', JSON.stringify(user));
      localStorage.setItem('token', token);

      set({ user, token, isAuthenticated: true, isLoading: false });
      toast.success('Login successful!');
      return true;
    } catch (error) {
      set({ isLoading: false });
      return false;
    }
  },

  // Register
  register: async (data) => {
    try {
      set({ isLoading: true });
      const response = await authAPI.register(data);
      const { user, token } = response.data;

      localStorage.setItem('user', JSON.stringify(user));
      localStorage.setItem('token', token);

      set({ user, token, isAuthenticated: true, isLoading: false });
      toast.success('Registration successful!');
      return true;
    } catch (error) {
      set({ isLoading: false });
      return false;
    }
  },

  // Logout
  logout: () => {
    localStorage.removeItem('user');
    localStorage.removeItem('token');
    set({ user: null, token: null, isAuthenticated: false });
    toast.success('Logged out successfully');
  },

  // Refresh user data
  refreshUser: async () => {
    try {
      const response = await authAPI.getCurrentUser();
      const { user } = response.data;
      localStorage.setItem('user', JSON.stringify(user));
      set({ user });
    } catch (error) {
      console.error('Failed to refresh user:', error);
    }
  },

  // Update profile
  updateProfile: async (data) => {
    try {
      const response = await authAPI.updateProfile(data);
      const { user } = response.data;
      localStorage.setItem('user', JSON.stringify(user));
      set({ user });
      toast.success('Profile updated successfully');
      return true;
    } catch (error) {
      return false;
    }
  },
}));

export default useAuthStore;
