import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import {
  HeaderContainer,
  Logo,
  Nav,
  NavLink,
  UserMenu,
  UserButton,
  Dropdown,
  DropdownItem,
  MobileMenuButton,
  MobileMenu,
} from '../styles/HeaderStyles';

const Header = () => {
  const { user, logout, isTeacher, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [showMobileMenu, setShowMobileMenu] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/');
    setShowUserMenu(false);
  };

  const toggleUserMenu = () => {
    setShowUserMenu(!showUserMenu);
  };

  const toggleMobileMenu = () => {
    setShowMobileMenu(!showMobileMenu);
  };

  return (
    <HeaderContainer>
      <div className="header-content">
        <Link to="/">
          <Logo>📝 Blog Platform</Logo>
        </Link>

        <Nav>
          <NavLink to="/">Início</NavLink>

          {isAuthenticated && isTeacher() && (
            <>
              <NavLink to="/create-post">Criar Post</NavLink>
              <NavLink to="/admin">Administração</NavLink>
            </>
          )}

          {isAuthenticated ? (
            <UserMenu>
              <UserButton onClick={toggleUserMenu}>
                👤 {user?.name || user?.email}
                <span>▼</span>
              </UserButton>

              {showUserMenu && (
                <Dropdown>
                  <DropdownItem onClick={() => navigate('/admin')}>
                    Administração
                  </DropdownItem>
                  <DropdownItem onClick={handleLogout}>Sair</DropdownItem>
                </Dropdown>
              )}
            </UserMenu>
          ) : (
            <>
              <NavLink to="/login">Entrar</NavLink>
              <NavLink to="/register">Criar Conta</NavLink>
            </>
          )}

          <MobileMenuButton onClick={toggleMobileMenu}>☰</MobileMenuButton>
        </Nav>
      </div>

      {showMobileMenu && (
        <MobileMenu>
          <NavLink to="/" onClick={() => setShowMobileMenu(false)}>
            Início
          </NavLink>

          {isAuthenticated && isTeacher() && (
            <>
              <NavLink
                to="/create-post"
                onClick={() => setShowMobileMenu(false)}
              >
                Criar Post
              </NavLink>
              <NavLink to="/admin" onClick={() => setShowMobileMenu(false)}>
                Administração
              </NavLink>
            </>
          )}

          {isAuthenticated ? (
            <button onClick={handleLogout}>Sair</button>
          ) : (
            <>
              <NavLink to="/login" onClick={() => setShowMobileMenu(false)}>
                Entrar
              </NavLink>
              <NavLink to="/register" onClick={() => setShowMobileMenu(false)}>
                Criar Conta
              </NavLink>
            </>
          )}
        </MobileMenu>
      )}
    </HeaderContainer>
  );
};

export default Header;
