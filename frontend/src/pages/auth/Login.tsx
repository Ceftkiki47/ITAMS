import React, { useState } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faBoxArchive, faEye, faEyeSlash, faArrowRightToBracket } from '@fortawesome/free-solid-svg-icons';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';

const Login: React.FC = () => {
  const navigate = useNavigate();
  const { login } = useAuth();
  
  const [showPassword, setShowPassword] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setLoading(true);

    try {
      const res = await api.post('/auth/login', { email, password });
      if (res.data.success) {
        const { accessToken, user } = res.data.data;
        const mappedUser = {
          id: user.id,
          name: user.name,
          email: user.email,
          roleName: user.role || 'User',
        };
        login(accessToken, mappedUser);
        
        // Redirect based on role
        if (mappedUser.roleName === 'Administrator' || mappedUser.roleName === 'Admin') {
          navigate('/master-data/categories', { replace: true });
        } else {
          navigate('/dashboard', { replace: true });
        }
      }
    } catch (err: any) {
      setErrorMsg(err.response?.data?.message || 'Gagal masuk. Silakan periksa kredensial Anda.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-container">
      {/* Brand Header */}
      <div className="text-center">
        <div className="d-flex justify-content-center">
          <div className="login-header-icon">
            <FontAwesomeIcon icon={faBoxArchive} />
          </div>
        </div>
        <h3 className="fw-bold text-dark mb-1">AssetTrack Pro</h3>
        <p className="text-muted small">
          Sistem Manajemen<br />Enterprise
        </p>
      </div>

      {/* Login Card */}
      <div className="login-card">
        <h4 className="login-title">Selamat datang kembali</h4>
        <p className="login-subtitle">Silakan masukkan detail Anda untuk masuk</p>

        {errorMsg && (
          <div className="alert alert-danger py-2 small" role="alert">
            {errorMsg}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="mb-3">
            <label className="form-label" htmlFor="email">Email atau Username</label>
            <input
              type="text"
              id="email"
              className="form-control"
              placeholder="cth. budi@perusahaan.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <div className="mb-3">
            <label className="form-label" htmlFor="password">Kata Sandi</label>
            <div className="input-group">
              <input
                type={showPassword ? 'text' : 'password'}
                id="password"
                className="form-control password-input"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
              <span 
                className="input-group-text password-toggle" 
                onClick={() => setShowPassword(!showPassword)}
                role="button"
                aria-label="Toggle password visibility"
              >
                <FontAwesomeIcon icon={showPassword ? faEyeSlash : faEye} />
              </span>
            </div>
          </div>

          <div className="d-flex justify-content-between align-items-center mb-4">
            <div className="form-check">
              <input
                type="checkbox"
                className="form-check-input"
                id="rememberMe"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
              />
              <label className="form-check-label small fw-medium" htmlFor="rememberMe">
                Ingat saya
              </label>
            </div>
            <a href="#" className="small fw-semibold text-decoration-none" style={{ color: '#266DF0' }}>
              Lupa kata sandi?
            </a>
          </div>

          <button 
            type="submit" 
            className="btn btn-primary-custom w-100 d-flex justify-content-center align-items-center gap-2 text-white"
            disabled={loading}
          >
            {loading ? 'Masuk...' : 'Masuk'}
            {!loading && <FontAwesomeIcon icon={faArrowRightToBracket} style={{ fontSize: '0.9em' }} />}
          </button>
        </form>
      </div>

      {/* Footer Links */}
      <div className="login-footer-links">
        <a href="#">Kebijakan Privasi</a>
        <span>•</span>
        <a href="#">Syarat Layanan</a>
        <span>•</span>
        <a href="#">Dukungan</a>
      </div>
    </div>
  );
};

export default Login;
