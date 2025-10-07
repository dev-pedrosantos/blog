import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { usePosts } from '../contexts/PostContext';
import toast from 'react-hot-toast';
import {
  AdminContainer,
  AdminHeader,
  AdminTitle,
  CreateButton,
  PostsTable,
  TableHeader,
  TableRow,
  TableCell,
  PostTitle,
  PostAuthor,
  PostDate,
  ActionButtons,
  EditButton,
  DeleteButton,
  LoadingSpinner,
  EmptyState,
  SearchContainer,
  SearchInput,
  SearchIcon,
} from '../styles/AdminPanelStyles';
import Pagination from '../components/Pagination';

const AdminPanel = () => {
  const { allPosts, loading, deletePost } = usePosts();
  const [deletingId, setDeletingId] = useState(null);
  const [adminSearchTerm, setAdminSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(10); // 10 posts por página na admin

  // Filtrar posts para administração
  const filteredAdminPosts = allPosts.filter(
    post =>
      post.title.toLowerCase().includes(adminSearchTerm.toLowerCase()) ||
      post.content.toLowerCase().includes(adminSearchTerm.toLowerCase()) ||
      post.author.toLowerCase().includes(adminSearchTerm.toLowerCase())
  );

  // Paginação para administração
  const totalPages = Math.ceil(filteredAdminPosts.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const paginatedAdminPosts = filteredAdminPosts.slice(startIndex, endIndex);

  // Reset página quando busca muda
  React.useEffect(() => {
    setCurrentPage(1);
  }, [adminSearchTerm]);

  const handleDelete = async (id, title) => {
    if (!window.confirm(`Tem certeza que deseja excluir o post "${title}"?`)) {
      return;
    }

    setDeletingId(id);
    const result = await deletePost(id);

    if (result.success) {
      toast.success('Post excluído com sucesso!');
    } else {
      toast.error(result.error);
    }

    setDeletingId(null);
  };

  if (loading) {
    return (
      <AdminContainer>
        <LoadingSpinner />
      </AdminContainer>
    );
  }

  return (
    <AdminContainer>
      <AdminHeader>
        <AdminTitle>Painel Administrativo</AdminTitle>
        <CreateButton as={Link} to="/create-post">
          + Criar Novo Post
        </CreateButton>
      </AdminHeader>

      <SearchContainer>
        <SearchIcon>🔍</SearchIcon>
        <SearchInput
          type="text"
          placeholder="Buscar posts por título, conteúdo ou autor..."
          value={adminSearchTerm}
          onChange={e => setAdminSearchTerm(e.target.value)}
        />
      </SearchContainer>

      {filteredAdminPosts.length === 0 ? (
        <EmptyState>
          <h3>Nenhum post encontrado</h3>
          <p>
            {adminSearchTerm
              ? 'Nenhum post corresponde à sua busca.'
              : 'Crie seu primeiro post para começar!'}
          </p>
          <CreateButton as={Link} to="/create-post">
            {adminSearchTerm ? 'Limpar Busca' : 'Criar Primeiro Post'}
          </CreateButton>
        </EmptyState>
      ) : (
        <>
          <PostsTable>
            <TableHeader>
              <TableCell>Título</TableCell>
              <TableCell>Autor</TableCell>
              <TableCell>Data</TableCell>
              <TableCell>Ações</TableCell>
            </TableHeader>

            {paginatedAdminPosts.map(post => (
              <TableRow key={post.id}>
                <TableCell>
                  <PostTitle>{post.title}</PostTitle>
                </TableCell>
                <TableCell>
                  <PostAuthor>{post.author}</PostAuthor>
                </TableCell>
                <TableCell>
                  <PostDate>
                    {new Date(post.createdAt).toLocaleDateString('pt-BR')}
                  </PostDate>
                </TableCell>
                <TableCell>
                  <ActionButtons>
                    <EditButton as={Link} to={`/edit-post/${post.id}`}>
                      ✏️ Editar
                    </EditButton>
                    <DeleteButton
                      onClick={() => handleDelete(post.id, post.title)}
                      disabled={deletingId === post.id}
                    >
                      {deletingId === post.id ? 'Excluindo...' : '🗑️ Excluir'}
                    </DeleteButton>
                  </ActionButtons>
                </TableCell>
              </TableRow>
            ))}
          </PostsTable>

          <Pagination
            currentPage={currentPage}
            totalPages={totalPages}
            onPageChange={setCurrentPage}
            totalItems={filteredAdminPosts.length}
            itemsPerPage={itemsPerPage}
          />
        </>
      )}
    </AdminContainer>
  );
};

export default AdminPanel;
