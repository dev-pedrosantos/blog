import React, { createContext, useContext, useState, useEffect } from 'react';
import { api } from '../services/api';
import localStorageService from '../services/localStorage';

const AuthContext = createContext();

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth deve ser usado dentro de um AuthProvider');
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Inicializar com dados de exemplo
    localStorageService.initializeWithMockData();
    
    const token = localStorage.getItem('token');
    if (token) {
      api.defaults.headers.common['Authorization'] = `Bearer ${token}`;
      // Verificar se o token ainda é válido
      validateToken();
    } else {
      setLoading(false);
    }
  }, []);

  const validateToken = async () => {
    try {
      const response = await api.get('/auth/me');
      setUser(response.data);
    } catch (error) {
      console.warn('API não disponível, usando armazenamento local:', error.message);
      // Tentar buscar usuário no armazenamento local
      const currentUser = localStorageService.getCurrentUser();
      if (currentUser) {
        setUser(currentUser);
      } else {
        localStorage.removeItem('token');
        delete api.defaults.headers.common['Authorization'];
      }
    } finally {
      setLoading(false);
    }
  };

  const login = async (email, password) => {
    try {
      const response = await api.post('/auth/login', { email, password });
      const { token, user: userData } = response.data;
      
      localStorage.setItem('token', token);
      api.defaults.headers.common['Authorization'] = `Bearer ${token}`;
      setUser(userData);
      
      return { success: true };
    } catch (error) {
      console.warn('API não disponível, usando armazenamento local:', error.message);
      // Buscar usuário no armazenamento local
      const user = localStorageService.findUserByEmail(email);
      
      if (user && user.password === password) {
        const token = 'local-token-' + Date.now();
        localStorage.setItem('token', token);
        api.defaults.headers.common['Authorization'] = `Bearer ${token}`;
        
        // Remover senha do objeto user antes de salvar
        const { password: _, ...userWithoutPassword } = user;
        localStorageService.setCurrentUser(userWithoutPassword);
        setUser(userWithoutPassword);
        
        return { success: true };
      }
      
      return { 
        success: false, 
        error: 'Email ou senha incorretos' 
      };
    }
  };

  const register = async (userData) => {
    try {
      const response = await api.post('/auth/register', userData);
      const { token, user: newUser } = response.data;
      
      localStorage.setItem('token', token);
      api.defaults.headers.common['Authorization'] = `Bearer ${token}`;
      setUser(newUser);
      
      return { success: true };
    } catch (error) {
      console.warn('API não disponível, usando armazenamento local:', error.message);
      // Verificar se email já existe
      const existingUser = localStorageService.findUserByEmail(userData.email);
      if (existingUser) {
        return { 
          success: false, 
          error: 'Email já está em uso' 
        };
      }
      
      // Criar novo usuário
      const newUser = localStorageService.addUser(userData);
      const token = 'local-token-' + Date.now();
      localStorage.setItem('token', token);
      api.defaults.headers.common['Authorization'] = `Bearer ${token}`;
      
      // Remover senha do objeto user antes de salvar
      const { password: _, ...userWithoutPassword } = newUser;
      localStorageService.setCurrentUser(userWithoutPassword);
      setUser(userWithoutPassword);
      
      return { success: true };
    }
  };

  const logout = () => {
    localStorage.removeItem('token');
    delete api.defaults.headers.common['Authorization'];
    localStorageService.clearCurrentUser();
    setUser(null);
  };

  const isTeacher = () => {
    return user?.role === 'teacher';
  };

  const value = {
    user,
    loading,
    login,
    register,
    logout,
    isTeacher,
    isAuthenticated: !!user
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};
