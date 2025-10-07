// Serviço de armazenamento local persistente
class LocalStorageService {
  constructor() {
    this.USERS_KEY = 'blog_users';
    this.POSTS_KEY = 'blog_posts';
    this.CURRENT_USER_KEY = 'blog_current_user';
  }

  // Gerenciamento de usuários
  getUsers() {
    const users = localStorage.getItem(this.USERS_KEY);
    return users ? JSON.parse(users) : [];
  }

  saveUsers(users) {
    localStorage.setItem(this.USERS_KEY, JSON.stringify(users));
  }

  addUser(user) {
    const users = this.getUsers();
    const newUser = {
      ...user,
      id: `user-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      createdAt: new Date().toISOString(),
    };
    users.push(newUser);
    this.saveUsers(users);
    return newUser;
  }

  findUserByEmail(email) {
    const users = this.getUsers();
    return users.find(user => user.email === email);
  }

  updateUser(userId, updates) {
    const users = this.getUsers();
    const userIndex = users.findIndex(user => user.id === userId);
    if (userIndex !== -1) {
      users[userIndex] = { ...users[userIndex], ...updates };
      this.saveUsers(users);
      return users[userIndex];
    }
    return null;
  }

  // Gerenciamento de posts
  getPosts() {
    const posts = localStorage.getItem(this.POSTS_KEY);
    return posts ? JSON.parse(posts) : [];
  }

  savePosts(posts) {
    localStorage.setItem(this.POSTS_KEY, JSON.stringify(posts));
  }

  addPost(post) {
    const posts = this.getPosts();
    const newPost = {
      ...post,
      id: `post-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      comments: [],
    };
    posts.unshift(newPost); // Adicionar no início
    this.savePosts(posts);
    return newPost;
  }

  updatePost(postId, updates) {
    const posts = this.getPosts();
    const postIndex = posts.findIndex(post => post.id === postId);
    if (postIndex !== -1) {
      posts[postIndex] = {
        ...posts[postIndex],
        ...updates,
        updatedAt: new Date().toISOString(),
      };
      this.savePosts(posts);
      return posts[postIndex];
    }
    return null;
  }

  deletePost(postId) {
    const posts = this.getPosts();
    const filteredPosts = posts.filter(post => post.id !== postId);
    this.savePosts(filteredPosts);
    return true;
  }

  getPostById(postId) {
    const posts = this.getPosts();
    return posts.find(post => post.id === postId);
  }

  addComment(postId, comment) {
    const posts = this.getPosts();
    const postIndex = posts.findIndex(post => post.id === postId);
    if (postIndex !== -1) {
      const newComment = {
        ...comment,
        id: `comment-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
        createdAt: new Date().toISOString(),
      };
      posts[postIndex].comments = [
        ...(posts[postIndex].comments || []),
        newComment,
      ];
      this.savePosts(posts);
      return newComment;
    }
    return null;
  }

  // Gerenciamento de sessão
  getCurrentUser() {
    const user = localStorage.getItem(this.CURRENT_USER_KEY);
    return user ? JSON.parse(user) : null;
  }

  setCurrentUser(user) {
    if (user) {
      localStorage.setItem(this.CURRENT_USER_KEY, JSON.stringify(user));
    } else {
      localStorage.removeItem(this.CURRENT_USER_KEY);
    }
  }

  clearCurrentUser() {
    localStorage.removeItem(this.CURRENT_USER_KEY);
  }

  // Inicialização com dados de exemplo
  initializeWithMockData() {
    // Verificar se já existem dados
    if (this.getUsers().length > 0 || this.getPosts().length > 0) {
      return;
    }

    this.addMockData();
  }

  // Adicionar dados mock (força)
  addMockData() {
    // Adicionar usuário demo
    const demoUser = {
      name: 'Professor Demo',
      email: 'demo@professor.com',
      password: '123456',
      role: 'teacher',
    };
    this.addUser(demoUser);

    // Adicionar posts de exemplo
    const mockPosts = [
      {
        title: 'Introdução ao React Hooks',
        content:
          'Os React Hooks são uma funcionalidade introduzida no React 16.8 que permite usar estado e outras funcionalidades do React sem escrever uma classe. Eles permitem que você "conecte" estado e funcionalidades de ciclo de vida do React a componentes funcionais.\n\nOs hooks mais comuns incluem useState, useEffect, useContext, e muitos outros. Eles tornam o código mais limpo e reutilizável.',
        author: 'Prof. João Silva',
      },
      {
        title: 'Styled Components: CSS-in-JS',
        content:
          'Styled Components é uma biblioteca para React que permite escrever CSS-in-JS de forma elegante. Ela resolve muitos problemas do CSS tradicional, como escopo global, especificidade e reutilização.\n\nCom Styled Components, você pode criar componentes estilizados que são reutilizáveis, mantêm o escopo isolado e são facilmente testáveis.',
        author: 'Prof. Ana Oliveira',
      },
      {
        title: 'Gerenciamento de Estado com Context API',
        content:
          'A Context API do React é uma solução nativa para compartilhar dados entre componentes sem precisar passar props manualmente em cada nível da árvore de componentes.\n\nÉ especialmente útil para dados que precisam ser acessados por muitos componentes em diferentes níveis, como temas, preferências do usuário, ou dados de autenticação.',
        author: 'Prof. Roberto Alves',
      },
      {
        title: 'Gramática: Concordância Verbal e Nominal',
        content:
          'A concordância verbal é a relação de harmonia entre o verbo e o sujeito da oração. O verbo deve concordar em número (singular/plural) e pessoa (1ª, 2ª ou 3ª pessoa) com o sujeito.\n\nExemplos:\n- Os alunos estudam (sujeito plural → verbo plural)\n- O aluno estuda (sujeito singular → verbo singular)\n\nA concordância nominal estabelece a harmonia entre substantivos, adjetivos, artigos e pronomes. Todos devem concordar em gênero e número.\n\nExemplos:\n- As meninas inteligentes (feminino plural)\n- O menino inteligente (masculino singular)',
        author: 'Prof. Maria Santos',
      },
      {
        title: 'Matemática: Equações do Segundo Grau',
        content:
          'Uma equação do segundo grau é toda equação que pode ser escrita na forma ax² + bx + c = 0, onde a, b e c são números reais e a ≠ 0.\n\nPara resolver uma equação do segundo grau, utilizamos a fórmula de Bhaskara:\n\nx = (-b ± √(b² - 4ac)) / 2a\n\nO discriminante (Δ = b² - 4ac) nos informa sobre a natureza das raízes:\n- Δ > 0: duas raízes reais distintas\n- Δ = 0: uma raiz real dupla\n- Δ < 0: duas raízes complexas conjugadas',
        author: 'Prof. Carlos Mendes',
      },
      {
        title: 'História: Revolução Francesa (1789-1799)',
        content:
          'A Revolução Francesa foi um período de transformações políticas e sociais que marcou o fim do Antigo Regime na França. Principais causas:\n\n1. **Crise econômica**: Dificuldades financeiras do Estado\n2. **Desigualdade social**: Sociedade dividida em três estados\n3. **Influência do Iluminismo**: Ideias de liberdade e igualdade\n4. **Crise política**: Absolutismo em crise\n\nPrincipais fases:\n- **Assembleia Nacional (1789-1791)**: Fim dos privilégios feudais\n- **Convenção (1792-1795)**: República e Terror\n- **Diretório (1795-1799)**: Governo conservador\n- **Consulado (1799-1804)**: Ascensão de Napoleão',
        author: 'Prof. Luiza Fernandes',
      },
      {
        title: 'Geografia: Climas do Brasil',
        content:
          'O Brasil possui uma grande diversidade climática devido à sua extensão territorial e localização. Principais tipos climáticos:\n\n1. **Equatorial**: Região Amazônica\n   - Temperaturas elevadas o ano todo\n   - Chuvas abundantes e bem distribuídas\n\n2. **Tropical**: Centro do país\n   - Duas estações bem definidas: seca e chuvosa\n   - Temperaturas altas\n\n3. **Tropical de Altitude**: Regiões serranas\n   - Temperaturas mais amenas\n   - Chuvas de verão\n\n4. **Semiárido**: Nordeste\n   - Chuvas escassas e irregulares\n   - Vegetação de caatinga\n\n5. **Subtropical**: Sul do país\n   - Quatro estações bem definidas\n   - Possibilidade de geadas',
        author: 'Prof. Roberto Alves',
      },
      {
        title: 'Ciências: Sistema Digestório Humano',
        content:
          'O sistema digestório é responsável pela transformação dos alimentos em nutrientes que podem ser absorvidos pelo organismo. Principais órgãos:\n\n**Boca**: Mastigação e início da digestão (amilase salivar)\n\n**Esôfago**: Transporte do bolo alimentar até o estômago\n\n**Estômago**: Digestão química (ácido clorídrico e pepsina)\n\n**Intestino Delgado**: Absorção dos nutrientes\n- Duodeno: Digestão com sucos pancreático e biliar\n- Jejuno e Íleo: Absorção dos nutrientes\n\n**Intestino Grosso**: Absorção de água e formação das fezes\n\n**Ânus**: Eliminação das fezes\n\nO processo completo leva de 24 a 48 horas.',
        author: 'Prof. Ana Paula',
      },
      {
        title: 'Física: Leis de Newton',
        content:
          'As três leis de Newton são fundamentais para entender o movimento dos corpos:\n\n**1ª Lei - Inércia**:\n"Um corpo em repouso tende a permanecer em repouso, e um corpo em movimento tende a permanecer em movimento retilíneo uniforme, a menos que uma força resultante atue sobre ele."\n\n**2ª Lei - Princípio Fundamental da Dinâmica**:\n"A força resultante aplicada a um corpo é igual ao produto de sua massa pela aceleração adquirida."\nF = m × a\n\n**3ª Lei - Ação e Reação**:\n"A toda ação corresponde uma reação, com a mesma intensidade, mesma direção e sentidos opostos."\n\nEssas leis são aplicadas em diversos fenômenos do nosso dia a dia.',
        author: 'Prof. Marcos Oliveira',
      },
      {
        title: 'Química: Tabela Periódica e Propriedades',
        content:
          'A tabela periódica organiza os elementos químicos em ordem crescente de número atômico. Principais características:\n\n**Períodos (linhas horizontais)**:\n- 7 períodos\n- Mesmo número de camadas eletrônicas\n\n**Famílias/Grupos (colunas verticais)**:\n- 18 grupos\n- Propriedades químicas similares\n- Mesmo número de elétrons na camada de valência\n\n**Principais famílias**:\n- **Alcalinos** (Grupo 1): Li, Na, K, Rb, Cs, Fr\n- **Alcalinos-terrosos** (Grupo 2): Be, Mg, Ca, Sr, Ba, Ra\n- **Halogênios** (Grupo 17): F, Cl, Br, I, At\n- **Gases Nobres** (Grupo 18): He, Ne, Ar, Kr, Xe, Rn\n\nA tabela periódica é uma ferramenta essencial para prever propriedades dos elementos.',
        author: 'Prof. Sandra Costa',
      },
    ];

    mockPosts.forEach(post => this.addPost(post));
  }

  // Limpar todos os dados e recarregar com dados mock atualizados
  resetWithMockData() {
    // Limpar dados existentes
    localStorage.removeItem(this.POSTS_KEY);
    localStorage.removeItem(this.USERS_KEY);

    // Recarregar dados mock
    this.addMockData();
  }
}

const localStorageService = new LocalStorageService();
export default localStorageService;
