#!/usr/bin/env node

const fs = require('fs');
const path = require('path');

console.log('🚀 Configurando Blog Platform...\n');

// Criar arquivo .env se não existir
const envPath = path.join(__dirname, '..', '.env');
if (!fs.existsSync(envPath)) {
  const envContent = `# URL da API do backend
REACT_APP_API_URL=http://localhost:3001/api

# Configurações de ambiente
NODE_ENV=development`;

  fs.writeFileSync(envPath, envContent);
  console.log('✅ Arquivo .env criado');
} else {
  console.log('ℹ️  Arquivo .env já existe');
}

console.log('\n📋 Próximos passos:');
console.log('1. Instale as dependências: npm install');
console.log('2. Certifique-se de que o backend está rodando na porta 3001');
console.log('3. Inicie o projeto: npm start');
console.log('\n🎉 Setup concluído!');


