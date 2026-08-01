import React, { useState, useEffect, useMemo } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faBoxArchive, faGear, faArrowRightFromBracket, faChevronLeft, faChevronRight, faChevronDown, faChevronUp } from '@fortawesome/free-solid-svg-icons';
import { useAuth } from '../../context/AuthContext';
import { getRoleMenus } from '../../routes/roleMenuConfig';
import LiveClock from '../common/LiveClock';

const Sidebar: React.FC = () => {
  const { user, logout } = useAuth();
  const location = useLocation();
  const [expandedMenu, setExpandedMenu] = useState<string | null>(null);
  const [isCollapsed, setIsCollapsed] = useState(false);

  const menus = useMemo(() => getRoleMenus(user?.roleName), [user?.roleName]);

  useEffect(() => {
    // Auto expand menu if a submenu is active on page change
    const activeParent = menus.find(menu => 
      menu.subMenu?.some((sub: any) => location.pathname.startsWith(sub.path))
    );
    if (activeParent) {
      setExpandedMenu(activeParent.name);
    }
  }, [location.pathname]);

  const toggleMenu = (name: string) => {
    setExpandedMenu(prev => (prev === name ? null : name));
  };

  return (
    <div className={`sidebar ${isCollapsed ? 'sidebar-collapsed' : ''}`}>
      <div className="sidebar-brand">
        <div className="brand-icon">
          <FontAwesomeIcon icon={faBoxArchive} />
        </div>
        <div className="brand-text">
          <div className="brand-title">AssetTrack Pro</div>
          <div className="brand-subtitle">Enterprise Management</div>
        </div>
      </div>

      <div className={`live-clock-wrapper ${isCollapsed ? 'd-none' : ''}`}>
        <LiveClock />
      </div>

      <div className="sidebar-menu">
        {menus.map((menu) => (
          <div key={menu.name}>
            {menu.subMenu ? (
              <>
                <div 
                  className={`menu-item ${expandedMenu === menu.name || menu.subMenu.some((sub: any) => location.pathname.startsWith(sub.path)) ? 'active' : ''}`}
                  onClick={() => toggleMenu(menu.name)}
                  style={{ cursor: 'pointer', justifyContent: 'space-between' }}
                >
                  <div className="d-flex align-items-center gap-3">
                    <FontAwesomeIcon icon={menu.icon} className="menu-icon" />
                    {!isCollapsed && <span>{menu.name}</span>}
                  </div>
                  {!isCollapsed && <FontAwesomeIcon icon={expandedMenu === menu.name ? faChevronUp : faChevronDown} size="sm" />}
                </div>
                {!isCollapsed && expandedMenu === menu.name && (
                  <div className="sub-menu mt-1 ms-4 ps-2 border-start" style={{ borderColor: 'var(--border-color)' }}>
                    {menu.subMenu.map((sub: any) => (
                      <NavLink 
                        to={sub.path} 
                        key={sub.name}
                        className={({ isActive }) => `menu-item sub-menu-item ${isActive ? 'active' : ''}`}
                        style={{ padding: '0.5rem 1rem', fontSize: '0.875rem', marginBottom: '0.2rem' }}
                      >
                        <div className="d-flex align-items-center gap-2">
                          <span className="sub-menu-dot" />
                          <span>{sub.name}</span>
                        </div>
                      </NavLink>
                    ))}
                  </div>
                )}
              </>
            ) : (
              <NavLink 
                to={menu.path} 
                className={({ isActive }) => `menu-item ${isActive ? 'active' : ''}`}
              >
                <FontAwesomeIcon icon={menu.icon} className="menu-icon" />
                <span>{menu.name}</span>
              </NavLink>
            )}
          </div>
        ))}
      </div>

      <div className="sidebar-footer">
        <div className="menu-item">
          <FontAwesomeIcon icon={faGear} className="menu-icon" />
          <span>Pengaturan</span>
        </div>
        <div className="menu-item text-danger" onClick={logout} style={{ cursor: 'pointer' }}>
          <FontAwesomeIcon icon={faArrowRightFromBracket} className="menu-icon" />
          <span>Keluar</span>
        </div>
        
        <div className="d-flex justify-content-center mt-3 pt-3 border-top" style={{ borderColor: 'var(--border-color) !important' }}>
          <div 
            className="bg-light rounded-circle d-flex align-items-center justify-content-center text-muted hover-bg-gray" 
            onClick={() => setIsCollapsed(!isCollapsed)} 
            style={{ width: '32px', height: '32px', cursor: 'pointer' }}
          >
             <FontAwesomeIcon icon={isCollapsed ? faChevronRight : faChevronLeft} size="sm" />
          </div>
        </div>
      </div>
    </div>
  );
};

export default Sidebar;
