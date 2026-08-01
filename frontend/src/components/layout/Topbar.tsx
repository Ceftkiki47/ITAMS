import React from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faBell, faCircleQuestion, faUserCircle, faMoon, faSun, faSearch } from '@fortawesome/free-solid-svg-icons';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';

const Topbar: React.FC = () => {
  const { user } = useAuth();
  const { theme, toggleTheme } = useTheme();

  return (
    <div className="topbar">
      <div className="topbar-left flex-grow-1" style={{ maxWidth: '400px' }}>
        <div className="input-group">
          <span className="input-group-text bg-light border-end-0 text-muted">
            <FontAwesomeIcon icon={faSearch} />
          </span>
          <input 
            type="text" 
            className="form-control bg-light border-start-0" 
            placeholder="Cari aset, pengguna, atau laporan..." 
            style={{ boxShadow: 'none' }}
          />
        </div>
      </div>

      <div className="topbar-right">
        <div className="topbar-icon-btn" onClick={toggleTheme}>
          <FontAwesomeIcon icon={theme === 'light' ? faMoon : faSun} />
        </div>
        <div className="topbar-icon-btn position-relative">
          <FontAwesomeIcon icon={faBell} />
          <span className="position-absolute top-0 start-100 translate-middle p-1 bg-danger border border-light rounded-circle"></span>
        </div>
        <div className="topbar-icon-btn">
          <FontAwesomeIcon icon={faCircleQuestion} />
        </div>
        <div className="topbar-profile">
          <FontAwesomeIcon icon={faUserCircle} className="profile-avatar" />
          <div className="profile-info">
            <div className="profile-name">{user?.name || 'User'}</div>
            <div className="profile-role">{user?.roleName || 'Role'}</div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Topbar;
