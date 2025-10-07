# 📚 Blog Platform - Plataforma Educacional

Uma aplicação web completa para uma plataforma educacional de blogging desenvolvida em React, permitindo interação fluida entre alunos e professores com funcionalidades de criação, edição, visualização e gerenciamento de posts educacionais.

## 📖 Documentação

- **[📚 Documentação Técnica](./DOCUMENTATION.md)** - Documentação completa do sistema
- **[🏗️ Arquitetura](./ARCHITECTURE.md)** - Documentação de arquitetura do sistema

## 🚀 Funcionalidades

### Para Todos os Usuários

- **Registro de Conta**: Sistema completo de criação de conta para alunos e professores
- **Visualização de Posts**: Lista paginada de posts educacionais (6 posts por página)
- **Busca Inteligente**: Filtro em tempo real por título, conteúdo ou autor
- **Detalhes do Post**: Visualização completa do conteúdo com sistema de comentários
- **Comentários**: Sistema de comentários para interação entre usuários
- **Design Responsivo**: Interface adaptável para dispositivos móveis e desktop
- **Posts Educacionais**: Conteúdo sobre Português, Matemática, História, Geografia, Ciências, Física, Química e Tecnologia

### Para Professores Autenticados

- **Criação de Posts**: Formulário completo para criação de novos posts
- **Edição de Posts**: Edição de posts existentes com validação
- **Painel Administrativo**: Gerenciamento completo com busca e paginação (10 posts por página)
- **Exclusão de Posts**: Remoção segura de posts com confirmação
- **Autenticação Segura**: Sistema de login com validação de permissões
- **Busca Administrativa**: Campo de pesquisa dedicado para gerenciar posts

## ✨ Funcionalidades Recentes

### 🆕 Versão 1.2.0

- ✅ **Sistema de Paginação Completo**: Navegação eficiente através de posts
- ✅ **Busca Avançada**: Filtros em tempo real na página principal e admin
- ✅ **Posts Educacionais**: 10 posts sobre diferentes disciplinas acadêmicas
- ✅ **Painel Admin Aprimorado**: Gerenciamento com busca e paginação
- ✅ **Design Responsivo**: Interface otimizada para todos os dispositivos
- ✅ **Layout Corrigido**: Formulário de registro com campos organizados

### 📊 Estatísticas

- **10 Posts Educacionais** cobrindo 8 disciplinas
- **Paginação Inteligente** (6 posts/página principal, 10 posts/página admin)
- **Busca em Tempo Real** em título, conteúdo e autor
- **Interface 100% Responsiva** para mobile, tablet e desktop

## 🛠️ Tecnologias Utilizadas

- **React 18.2.0** - Framework principal
- **React Router DOM 6.3.0** - Roteamento
- **Styled Components 5.3.5** - Estilização
- **Axios 0.27.2** - Cliente HTTP
- **React Hook Form 7.34.2** - Gerenciamento de formulários
- **React Hot Toast 2.4.0** - Notificações
- **Context API** - Gerenciamento de estado global

## 📁 Estrutura do Projeto

```
src/
├── components/           # Componentes reutilizáveis
│   ├── Header.js        # Cabeçalho da aplicação
│   ├── LoadingSpinner.js # Spinner de carregamento
│   └── ProtectedRoute.js # Rota protegida para professores
├── contexts/            # Contextos para gerenciamento de estado
│   ├── AuthContext.js   # Contexto de autenticação
│   └── PostContext.js   # Contexto de posts
├── pages/               # Páginas da aplicação
│   ├── Home.js          # Página inicial
│   ├── PostDetail.js    # Detalhes do post
│   ├── Login.js         # Página de login
│   ├── CreatePost.js    # Criação de posts
│   ├── EditPost.js      # Edição de posts
│   └── AdminPanel.js    # Painel administrativo
├── services/            # Serviços externos
│   └── api.js           # Configuração da API
├── styles/              # Estilos organizados por componente
│   ├── GlobalStyle.js   # Estilos globais
│   ├── AppStyles.js     # Estilos do App
│   ├── HeaderStyles.js  # Estilos do Header
│   ├── HomeStyles.js    # Estilos da Home
│   ├── PostDetailStyles.js # Estilos do PostDetail
│   ├── LoginStyles.js   # Estilos do Login
│   ├── CreatePostStyles.js # Estilos do CreatePost
│   ├── EditPostStyles.js # Estilos do EditPost
│   └── AdminPanelStyles.js # Estilos do AdminPanel
├── App.js               # Componente principal
└── index.js             # Ponto de entrada
```

## 🚀 Como Iniciar o Projeto

### Pré-requisitos

- Node.js (versão 16 ou superior)
- npm ou yarn
- Backend Node.js

### Instalação

1. **Clone o repositório**

```bash
git clone <url-do-repositorio>
cd blog
```

2. **Instale as dependências**

```bash
npm install
# ou
yarn install
```

3. **Configure as variáveis de ambiente**

```bash
# Crie um arquivo .env na raiz do projeto
echo "REACT_APP_API_URL=http://localhost:3001/api" > .env
```

4. **Inicie o servidor de desenvolvimento**

```bash
npm start
# ou
yarn start
```

5. **Acesse a aplicação**
   Abra [http://localhost:3000](http://localhost:3000) no seu navegador.

## 🔧 Configuração da API

A aplicação espera que o backend esteja rodando na porta 3001 com os seguintes endpoints:

### Endpoints Necessários

#### Autenticação

- `POST /api/auth/register` - Registro de novo usuário
- `POST /api/auth/login` - Login de usuário
- `GET /api/auth/me` - Verificar usuário autenticado

#### Posts

- `GET /api/posts` - Listar todos os posts
- `GET /api/posts/:id` - Buscar post por ID
- `POST /api/posts` - Criar novo post
- `PUT /api/posts/:id` - Atualizar post
- `DELETE /api/posts/:id` - Excluir post

#### Comentários

- `POST /api/posts/:id/comments` - Adicionar comentário

### Estrutura de Dados

#### Post

```json
{
  "id": "string",
  "title": "string",
  "content": "string",
  "author": "string",
  "createdAt": "ISO 8601",
  "updatedAt": "ISO 8601",
  "comments": []
}
```

#### Comentário

```json
{
  "id": "string",
  "content": "string",
  "author": "string",
  "createdAt": "ISO 8601"
}
```

#### Usuário

```json
{
  "id": "string",
  "name": "string",
  "email": "string",
  "role": "teacher" | "student"
}
```

#### Registro de Usuário

```json
{
  "name": "string",
  "email": "string",
  "password": "string",
  "role": "teacher" | "student"
}
```

## 🎨 Arquitetura e Padrões

### Gerenciamento de Estado

- **Context API**: Para estado global (autenticação e posts)
- **useState/useEffect**: Para estado local dos componentes
- **Custom Hooks**: Para lógica reutilizável

### Roteamento

- **React Router DOM**: Roteamento client-side
- **Protected Routes**: Rotas protegidas para professores
- **Nested Routes**: Estrutura hierárquica de rotas

### Estilização

- **Styled Components**: CSS-in-JS com tema consistente
- **Design System**: Componentes reutilizáveis
- **Responsive Design**: Mobile-first approach
- **Acessibilidade**: ARIA labels e navegação por teclado

### Validação e Tratamento de Erros

- **Form Validation**: Validação client-side com feedback visual
- **Error Boundaries**: Tratamento de erros React
- **Toast Notifications**: Feedback visual para ações do usuário
- **Loading States**: Estados de carregamento em todas as operações

## 📱 Responsividade

A aplicação foi desenvolvida com abordagem mobile-first:

- **Mobile**: < 768px - Layout em coluna única
- **Tablet**: 768px - 1024px - Layout híbrido
- **Desktop**: > 1024px - Layout completo

### Breakpoints

```css
@media (max-width: 768px) {
  /* Estilos para mobile */
}
```

## 🔐 Segurança

### Autenticação

- **JWT Tokens**: Armazenamento seguro no localStorage
- **Token Refresh**: Renovação automática de tokens
- **Route Protection**: Verificação de permissões em rotas sensíveis

### Validação

- **Input Sanitization**: Limpeza de dados de entrada
- **XSS Protection**: Prevenção de ataques XSS
- **CSRF Protection**: Tokens CSRF nas requisições

## 🧪 Testes

### Estrutura de Testes

```bash
# Executar testes
npm test

# Executar testes com coverage
npm run test:coverage

# Executar testes em modo watch
npm run test:watch
```

### Tipos de Testes

- **Unit Tests**: Componentes individuais
- **Integration Tests**: Fluxos completos
- **E2E Tests**: Testes end-to-end (opcional)

## 🚀 Build e Deploy

### Build de Produção

```bash
npm run build
```

### Deploy

```bash
# Deploy para Vercel
vercel --prod

# Deploy para Netlify
netlify deploy --prod

# Deploy para AWS S3
aws s3 sync build/ s3://seu-bucket
```

## 📊 Performance

### Otimizações Implementadas

- **Code Splitting**: Carregamento sob demanda
- **Lazy Loading**: Componentes carregados quando necessário
- **Memoization**: React.memo para componentes puros
- **Bundle Optimization**: Otimização do bundle final

### Métricas

- **First Contentful Paint**: < 1.5s
- **Largest Contentful Paint**: < 2.5s
- **Cumulative Layout Shift**: < 0.1

## 🐛 Troubleshooting

### Problemas Comuns

1. **Erro de CORS**

   - Verificar configuração do backend
   - Adicionar headers CORS apropriados

2. **Token expirado**

   - Fazer logout e login novamente
   - Verificar configuração do JWT

3. **Posts não carregam**
   - Verificar se o backend está rodando
   - Verificar URL da API no .env

### Logs de Debug

```bash
# Habilitar logs detalhados
REACT_APP_DEBUG=true npm start
```
