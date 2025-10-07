import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { usePosts } from '../contexts/PostContext';
import { useAuth } from '../contexts/AuthContext';
import toast from 'react-hot-toast';
import { 
  PostContainer, 
  PostHeader, 
  PostTitle, 
  PostMeta, 
  PostContent, 
  BackButton,
  CommentsSection,
  CommentForm,
  CommentItem,
  CommentAuthor,
  CommentDate,
  CommentText
} from '../styles/PostDetailStyles';
import LoadingSpinner from '../components/LoadingSpinner';

const PostDetail = () => {
  const { id } = useParams();
  const { getPostById, addComment } = usePosts();
  const { isAuthenticated } = useAuth();
  const [post, setPost] = useState(null);
  const [loading, setLoading] = useState(true);
  const [commentText, setCommentText] = useState('');
  const [submittingComment, setSubmittingComment] = useState(false);

  useEffect(() => {
    const fetchPost = async () => {
      try {
        const postData = await getPostById(id);
        setPost(postData);
      } catch (error) {
        toast.error('Erro ao carregar o post');
      } finally {
        setLoading(false);
      }
    };

    if (id) {
      fetchPost();
    }
  }, [id, getPostById]);

  const handleSubmitComment = async (e) => {
    e.preventDefault();
    if (!commentText.trim()) return;

    setSubmittingComment(true);
    const result = await addComment(id, { content: commentText });
    
    if (result.success) {
      setCommentText('');
      toast.success('Comentário adicionado com sucesso!');
      // Recarregar o post para mostrar o novo comentário
      const updatedPost = await getPostById(id);
      setPost(updatedPost);
    } else {
      toast.error(result.error);
    }
    
    setSubmittingComment(false);
  };

  if (loading) {
    return (
      <PostContainer>
        <LoadingSpinner />
      </PostContainer>
    );
  }

  if (!post) {
    return (
      <PostContainer>
        <div style={{ textAlign: 'center', padding: '2rem' }}>
          <h2>Post não encontrado</h2>
          <p>O post que você está procurando não existe ou foi removido.</p>
          <BackButton as={Link} to="/">← Voltar para o início</BackButton>
        </div>
      </PostContainer>
    );
  }

  return (
    <PostContainer>
      <BackButton as={Link} to="/">← Voltar para o início</BackButton>
      
      <PostHeader>
        <PostTitle>{post.title}</PostTitle>
        <PostMeta>
          Por <strong>{post.author}</strong> • {new Date(post.createdAt).toLocaleDateString('pt-BR')}
        </PostMeta>
      </PostHeader>

      <PostContent>
        {post.content.split('\n').map((paragraph, index) => (
          <p key={index}>{paragraph}</p>
        ))}
      </PostContent>

      <CommentsSection>
        <h3>Comentários ({post.comments?.length || 0})</h3>
        
        {isAuthenticated ? (
          <CommentForm onSubmit={handleSubmitComment}>
            <textarea
              value={commentText}
              onChange={(e) => setCommentText(e.target.value)}
              placeholder="Escreva seu comentário..."
              rows="4"
              required
            />
            <button type="submit" disabled={submittingComment || !commentText.trim()}>
              {submittingComment ? 'Enviando...' : 'Enviar Comentário'}
            </button>
          </CommentForm>
        ) : (
          <p style={{ textAlign: 'center', color: '#6b7280', padding: '1rem' }}>
            <Link to="/login" style={{ color: '#3b82f6' }}>Faça login</Link> para comentar
          </p>
        )}

        {post.comments && post.comments.length > 0 ? (
          <div>
            {post.comments.map((comment, index) => (
              <CommentItem key={index}>
                <CommentAuthor>{comment.author || 'Usuário Anônimo'}</CommentAuthor>
                <CommentDate>
                  {new Date(comment.createdAt).toLocaleDateString('pt-BR')}
                </CommentDate>
                <CommentText>{comment.content}</CommentText>
              </CommentItem>
            ))}
          </div>
        ) : (
          <p style={{ textAlign: 'center', color: '#6b7280', padding: '2rem' }}>
            Nenhum comentário ainda. Seja o primeiro a comentar!
          </p>
        )}
      </CommentsSection>
    </PostContainer>
  );
};

export default PostDetail;
