import React, { createContext, useContext, useState, useEffect } from 'react';
import { api } from '../services/api';
import localStorageService from '../services/localStorage';

const PostContext = createContext();

export const usePosts = () => {
  const context = useContext(PostContext);
  if (!context) {
    throw new Error('usePosts deve ser usado dentro de um PostProvider');
  }
  return context;
};

export const PostProvider = ({ children }) => {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(6); // 6 posts por página

  const fetchPosts = async () => {
    setLoading(true);
    try {
      const response = await api.get('/posts');
      setPosts(response.data);
    } catch (error) {
      console.warn('API não disponível, usando armazenamento local:', error.message);
      // Usar dados do armazenamento local
      const localPosts = localStorageService.getPosts();
      setPosts(localPosts);
    } finally {
      setLoading(false);
    }
  };

  const getPostById = async (id) => {
    // Primeiro, tentar buscar nos posts já carregados
    const existingPost = posts.find(p => p.id === id);
    if (existingPost) {
      return existingPost;
    }

    try {
      const response = await api.get(`/posts/${id}`);
      return response.data;
    } catch (error) {
      console.warn('API não disponível, buscando no armazenamento local:', error.message);
      // Buscar no armazenamento local
      const post = localStorageService.getPostById(id);
      if (post) {
        return post;
      }
      throw new Error('Post não encontrado');
    }
  };

  const createPost = async (postData) => {
    try {
      const response = await api.post('/posts', postData);
      setPosts(prev => [response.data, ...prev]);
      return { success: true, data: response.data };
    } catch (error) {
      console.warn('API não disponível, usando armazenamento local:', error.message);
      // Criar post no armazenamento local
      const newPost = localStorageService.addPost(postData);
      setPosts(prev => [newPost, ...prev]);
      return { success: true, data: newPost };
    }
  };

  const updatePost = async (id, postData) => {
    try {
      const response = await api.put(`/posts/${id}`, postData);
      setPosts(prev => prev.map(post => 
        post.id === id ? response.data : post
      ));
      return { success: true, data: response.data };
    } catch (error) {
      console.warn('API não disponível, usando armazenamento local:', error.message);
      // Atualizar post no armazenamento local
      const updatedPost = localStorageService.updatePost(id, postData);
      if (updatedPost) {
        setPosts(prev => prev.map(post => 
          post.id === id ? updatedPost : post
        ));
        return { success: true, data: updatedPost };
      }
      return { success: false, error: 'Post não encontrado' };
    }
  };

  const deletePost = async (id) => {
    try {
      await api.delete(`/posts/${id}`);
      setPosts(prev => prev.filter(post => post.id !== id));
      return { success: true };
    } catch (error) {
      console.warn('API não disponível, usando armazenamento local:', error.message);
      // Excluir post do armazenamento local
      const success = localStorageService.deletePost(id);
      if (success) {
        setPosts(prev => prev.filter(post => post.id !== id));
        return { success: true };
      }
      return { success: false, error: 'Erro ao excluir post' };
    }
  };

  const addComment = async (postId, commentData) => {
    try {
      const response = await api.post(`/posts/${postId}/comments`, commentData);
      // Atualizar o post específico na lista
      setPosts(prev => prev.map(post => 
        post.id === postId 
          ? { ...post, comments: [...(post.comments || []), response.data] }
          : post
      ));
      return { success: true, data: response.data };
    } catch (error) {
      console.warn('API não disponível, usando armazenamento local:', error.message);
      // Adicionar comentário no armazenamento local
      const newComment = localStorageService.addComment(postId, commentData);
      if (newComment) {
        setPosts(prev => prev.map(post => 
          post.id === postId 
            ? { ...post, comments: [...(post.comments || []), newComment] }
            : post
        ));
        return { success: true, data: newComment };
      }
      return { success: false, error: 'Erro ao adicionar comentário' };
    }
  };

  const filteredPosts = posts.filter(post => 
    post.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    post.content.toLowerCase().includes(searchTerm.toLowerCase()) ||
    post.author.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // Paginação
  const totalPages = Math.ceil(filteredPosts.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const paginatedPosts = filteredPosts.slice(startIndex, endIndex);

  // Reset página quando busca muda
  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm]);

  useEffect(() => {
    fetchPosts();
  }, []);

  const refreshPosts = () => {
    fetchPosts();
  };

  const forceUpdate = () => {
    setPosts(prev => [...prev]);
  };

  const value = {
    posts: paginatedPosts,
    allPosts: posts,
    filteredPosts,
    loading,
    searchTerm,
    setSearchTerm,
    currentPage,
    setCurrentPage,
    totalPages,
    itemsPerPage,
    fetchPosts,
    refreshPosts,
    forceUpdate,
    getPostById,
    createPost,
    updatePost,
    deletePost,
    addComment
  };

  return (
    <PostContext.Provider value={value}>
      {children}
    </PostContext.Provider>
  );
};
