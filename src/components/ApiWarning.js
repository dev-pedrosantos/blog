import React, { useState, useEffect } from 'react';
import styled from 'styled-components';

const WarningContainer = styled.div`
  background: #fef3c7;
  border: 1px solid #f59e0b;
  border-radius: 8px;
  padding: 1rem;
  margin: 1rem;
  color: #92400e;
  display: flex;
  align-items: center;
  gap: 0.75rem;
  font-size: 0.875rem;
  position: relative;
`;

const CloseButton = styled.button`
  background: none;
  border: none;
  color: #92400e;
  font-size: 1.25rem;
  cursor: pointer;
  padding: 0;
  margin-left: auto;
  
  &:hover {
    opacity: 0.7;
  }
`;

const ApiWarning = () => {
  const [show, setShow] = useState(false);
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    // Verificar se a API está disponível
    const checkApi = async () => {
      try {
        const response = await fetch('http://localhost:3001/api/health', {
          method: 'GET',
          timeout: 3000
        });
        if (!response.ok) {
          throw new Error('API não disponível');
        }
      } catch (error) {
        setShow(true);
      }
    };

    checkApi();
  }, []);

  if (!show || dismissed) {
    return null;
  }

  return (
    <WarningContainer>
      <span>⚠️</span>
      <div>
        <strong>Sistema Funcional:</strong> A aplicação está funcionando com armazenamento local. 
        Todas as funcionalidades estão disponíveis: login, cadastro, criação e edição de posts. 
        Use <code>demo@professor.com</code> / <code>123456</code> para testar como professor.
      </div>
      <CloseButton onClick={() => setDismissed(true)}>
        ×
      </CloseButton>
    </WarningContainer>
  );
};

export default ApiWarning;
