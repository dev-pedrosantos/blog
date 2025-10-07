import React from 'react';
import { Link } from 'react-router-dom';
import { usePosts } from '../contexts/PostContext';
import { 
  MainContent, 
  SearchContainer, 
  SearchInput, 
  SearchIcon,
  Grid,
  Card,
  PostTitle,
  PostMeta,
  PostExcerpt,
  ReadMoreButton
} from '../styles/HomeStyles';
import LoadingSpinner from '../components/LoadingSpinner';
import Pagination from '../components/Pagination';

const Home = () => {
  const { 
    posts, 
    loading, 
    searchTerm, 
    setSearchTerm, 
    currentPage, 
    setCurrentPage, 
    totalPages, 
    itemsPerPage,
    filteredPosts 
  } = usePosts();

  if (loading) {
    return (
      <MainContent>
        <LoadingSpinner />
      </MainContent>
    );
  }

  return (
    <MainContent>
      <h1>Blog da Plataforma</h1>
      <p>Explore os posts mais recentes e mantenha-se atualizado com as novidades.</p>

      <SearchContainer>
        <SearchIcon>🔍</SearchIcon>
        <SearchInput
          type="text"
          placeholder="Buscar posts por título, conteúdo ou autor..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
      </SearchContainer>

      {filteredPosts.length === 0 ? (
        <Card>
          <p>Nenhum post encontrado.</p>
        </Card>
      ) : (
        <>
          <Grid>
            {posts.map((post) => (
              <Card key={post.id}>
                <PostTitle>{post.title}</PostTitle>
                <PostMeta>
                  Por <strong>{post.author}</strong> • {new Date(post.createdAt).toLocaleDateString('pt-BR')}
                </PostMeta>
                <PostExcerpt>
                  {post.content.length > 150 
                    ? `${post.content.substring(0, 150)}...` 
                    : post.content
                  }
                </PostExcerpt>
                <ReadMoreButton as={Link} to={`/post/${post.id}`}>
                  Ler mais →
                </ReadMoreButton>
              </Card>
            ))}
          </Grid>
          
          <Pagination
            currentPage={currentPage}
            totalPages={totalPages}
            onPageChange={setCurrentPage}
            totalItems={filteredPosts.length}
            itemsPerPage={itemsPerPage}
          />
        </>
      )}
    </MainContent>
  );
};

export default Home;
