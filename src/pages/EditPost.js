import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { usePosts } from '../contexts/PostContext';
import toast from 'react-hot-toast';
import { 
  EditContainer, 
  EditCard, 
  EditTitle, 
  EditForm, 
  FormGroup, 
  Label, 
  Input, 
  TextArea, 
  Button, 
  ErrorMessage,
  ButtonGroup,
  LoadingSpinner
} from '../styles/EditPostStyles';

const EditPost = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { getPostById, updatePost, refreshPosts } = usePosts();
  const [formData, setFormData] = useState({
    title: '',
    content: '',
    author: ''
  });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const fetchPost = async () => {
      try {
        const post = await getPostById(id);
        setFormData({
          title: post.title,
          content: post.content,
          author: post.author
        });
      } catch (error) {
        toast.error('Erro ao carregar o post');
        navigate('/');
      } finally {
        setLoading(false);
      }
    };

    if (id) {
      fetchPost();
    }
  }, [id, getPostById, navigate]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    // Limpar erro quando o usuário começar a digitar
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: ''
      }));
    }
  };

  const validateForm = () => {
    const newErrors = {};

    if (!formData.title.trim()) {
      newErrors.title = 'Título é obrigatório';
    } else if (formData.title.length < 5) {
      newErrors.title = 'Título deve ter pelo menos 5 caracteres';
    }

    if (!formData.content.trim()) {
      newErrors.content = 'Conteúdo é obrigatório';
    } else if (formData.content.length < 50) {
      newErrors.content = 'Conteúdo deve ter pelo menos 50 caracteres';
    }

    if (!formData.author.trim()) {
      newErrors.author = 'Autor é obrigatório';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }

    setSubmitting(true);
    const result = await updatePost(id, formData);
    
    if (result.success) {
      toast.success('Post atualizado com sucesso!');
      refreshPosts(); // Recarregar a lista de posts
      navigate(`/post/${id}`);
    } else {
      toast.error(result.error);
    }
    
    setSubmitting(false);
  };

  const handleCancel = () => {
    navigate(`/post/${id}`);
  };

  if (loading) {
    return (
      <EditContainer>
        <LoadingSpinner />
      </EditContainer>
    );
  }

  return (
    <EditContainer>
      <EditCard>
        <EditTitle>Editar Post</EditTitle>
        
        <EditForm onSubmit={handleSubmit}>
          <FormGroup>
            <Label htmlFor="title">Título do Post</Label>
            <Input
              type="text"
              id="title"
              name="title"
              value={formData.title}
              onChange={handleChange}
              placeholder="Digite o título do post"
              required
            />
            {errors.title && <ErrorMessage>{errors.title}</ErrorMessage>}
          </FormGroup>

          <FormGroup>
            <Label htmlFor="author">Autor</Label>
            <Input
              type="text"
              id="author"
              name="author"
              value={formData.author}
              onChange={handleChange}
              placeholder="Nome do autor"
              required
            />
            {errors.author && <ErrorMessage>{errors.author}</ErrorMessage>}
          </FormGroup>

          <FormGroup>
            <Label htmlFor="content">Conteúdo</Label>
            <TextArea
              id="content"
              name="content"
              value={formData.content}
              onChange={handleChange}
              placeholder="Escreva o conteúdo do post aqui..."
              rows="15"
              required
            />
            {errors.content && <ErrorMessage>{errors.content}</ErrorMessage>}
          </FormGroup>

          <ButtonGroup>
            <Button type="button" variant="secondary" onClick={handleCancel}>
              Cancelar
            </Button>
            <Button type="submit" disabled={submitting}>
              {submitting ? 'Salvando...' : 'Salvar Alterações'}
            </Button>
          </ButtonGroup>
        </EditForm>
      </EditCard>
    </EditContainer>
  );
};

export default EditPost;
