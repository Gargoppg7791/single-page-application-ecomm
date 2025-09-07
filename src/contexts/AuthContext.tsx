import React, { createContext, useContext, useState, useEffect } from 'react';
import axios from 'axios';
import toast from 'react-hot-toast';
import { AuthContextType, User } from '../types';

const AuthContext = createContext<AuthContextType | null>(null);

// Mock API for demonstration - Replace with your actual backend
const mockLogin = async (email: string, password: string): Promise<User> => {
  // Simulate API call
  await new Promise(resolve => setTimeout(resolve, 1000));
  
  // Check for registered users in localStorage
  const registeredUsers = JSON.parse(localStorage.getItem('registeredUsers') || '[]');
  const foundUser = registeredUsers.find((user: any) => user.email === email && user.password === password);
  
  if (foundUser) {
    return {
      id: foundUser.id,
      email: foundUser.email,
      name: foundUser.name,
      token: `mock-jwt-token-${foundUser.id}`
    };
  }
  
  // Default admin user
  if (email === 'admin@company.com' && password === 'admin123') {
    return {
      id: '1',
      email: 'admin@company.com',
      name: 'Admin User',
      token: 'mock-jwt-token-123'
    };
  }
  throw new Error('Invalid credentials');
};

const mockRegister = async (name: string, email: string, password: string): Promise<User> => {
  // Simulate API call
  await new Promise(resolve => setTimeout(resolve, 1000));
  
  // Check if user already exists
  const registeredUsers = JSON.parse(localStorage.getItem('registeredUsers') || '[]');
  const existingUser = registeredUsers.find((user: any) => user.email === email);
  
  if (existingUser) {
    throw new Error('User already exists with this email');
  }
  
  // Create new user
  const newUser = {
    id: Date.now().toString(),
    email,
    name,
    password // In real app, this should be hashed
  };
  
  // Save to localStorage
  registeredUsers.push(newUser);
  localStorage.setItem('registeredUsers', JSON.stringify(registeredUsers));
  return {
    id: newUser.id,
    email,
    name,
    token: `mock-jwt-token-${newUser.id}`
  };
};

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    // Check for stored user
    const storedUser = localStorage.getItem('user');
    if (storedUser) {
      setUser(JSON.parse(storedUser));
    }
  }, []);

  const login = async (email: string, password: string) => {
    setIsLoading(true);
    try {
      const userData = await mockLogin(email, password);
      setUser(userData);
      localStorage.setItem('user', JSON.stringify(userData));
      toast.success('Successfully logged in!');
    } catch (error) {
      toast.error('Login failed. Please check your credentials.');
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  const register = async (name: string, email: string, password: string) => {
    setIsLoading(true);
    try {
      const userData = await mockRegister(name, email, password);
      setUser(userData);
      localStorage.setItem('user', JSON.stringify(userData));
      toast.success('Account created successfully!');
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Registration failed. Please try again.';
      toast.error(errorMessage);
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('user');
    toast.success('Logged out successfully!');
  };

  return (
    <AuthContext.Provider value={{ user, login, register, logout, isLoading }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};