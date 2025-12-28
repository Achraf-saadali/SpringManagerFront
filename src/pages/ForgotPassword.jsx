import React, { useState, useEffect } from 'react';
import { backend_springboot_URL } from '../uri/uris.jsx';
import { useNavigate, useSearchParams } from 'react-router-dom';

function ResetPassword() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const tokenFromUrl =searchParams.get("pwdToken");
  const email = searchParams.get("email")
  console.log("token from url is ...",tokenFromUrl);

  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const [token, setToken] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  useEffect(() => {
    if (tokenFromUrl) {
      setToken(tokenFromUrl);
    }
  }, [tokenFromUrl]);

  const handleResetPassword = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setMessage('');

    if (!token) {
      setError('Token manquant.');
      setLoading(false);
      return;
    }

    if (!newPassword || !confirmPassword) {
      setError('Veuillez remplir tous les champs.');
      setLoading(false);
      return;
    }

    if (newPassword.length < 6) {
      setError('Le mot de passe doit contenir au moins 6 caractères.');
      setLoading(false);
      return;
    }

    if (newPassword !== confirmPassword) {
      setError('Les mots de passe ne correspondent pas.');
      setLoading(false);
      return;
    }

    try {
      const response = await backend_springboot_URL.post(
        `/password/reset-password?password=${encodeURIComponent(newPassword)}&token=${encodeURIComponent(token)}&email=${email}&role=${localStorage.getItem("pwdRole")}`
      );

      localStorage.removeItem("pwdRole");

      const { status, message: responseMessage } = response.data;

      if (status === 200) {
        setMessage(responseMessage || 'Mot de passe réinitialisé avec succès !');
        setNewPassword('');
        setConfirmPassword('');
        
        setTimeout(() => {
          navigate('/');
        }, 2000);
      } else {
        setError(responseMessage || 'Erreur lors de la réinitialisation du mot de passe.');
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Token invalide ou expiré.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-card">
        <div style={{ textAlign: 'center', marginBottom: '32px' }}>
          <div style={{ fontSize: '48px', marginBottom: '16px' }}>🔐</div>
          <h1 className="auth-title">Réinitialiser le mot de passe</h1>
          <p style={{ color: 'var(--subtext)', fontSize: '14px', lineHeight: '1.5' }}>
            Entrez votre nouveau mot de passe sécurisé
          </p>
        </div>

        <form onSubmit={handleResetPassword}>


          <div className="form-group">
            <label htmlFor="newPassword" className="form-label">Nouveau Mot de Passe</label>
            <input
              type="password"
              id="newPassword"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder="Minimum 6 caractères"
              className="input"
              disabled={loading}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="confirmPassword" className="form-label">Confirmer le Mot de Passe</label>
            <input
              type="password"
              id="confirmPassword"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="Retapez le mot de passe"
              className="input"
              disabled={loading}
              required
            />
          </div>

          <div className="form-actions">
            <button
              type="submit"
              disabled={loading}
              className="btn btn-primary"
              style={{ width: '100%' }}
            >
              {loading ? (
                <span className="loading-text">
                  <span className="loading-spinner"></span>
                  Réinitialisation...
                </span>
              ) : (
                '🔒 Réinitialiser le mot de passe'
              )}
            </button>
          </div>
        </form>

        {message && (
          <div className="status-message status-success">
            <span>✅</span>
            <span>{message}</span>
          </div>
        )}

        {error && (
          <div className="status-message status-error">
            <span>⚠️</span>
            <span>{error}</span>
          </div>
        )}

        <div style={{ 
          textAlign: 'center', 
          marginTop: '32px', 
          paddingTop: '24px', 
          borderTop: '1px solid var(--border)' 
        }}>
          <button 
            type="button"
            onClick={() => navigate('/')} 
            style={{
              background: 'none',
              border: 'none',
              color: 'var(--text)',
              fontSize: '14px',
              fontWeight: '600',
              cursor: 'pointer',
              padding: '8px 16px',
              borderRadius: '8px',
              transition: 'background-color 0.2s ease'
            }}
            onMouseEnter={(e) => e.target.style.backgroundColor = 'var(--muted)'}
            onMouseLeave={(e) => e.target.style.backgroundColor = 'transparent'}
          >
            ← Retour à la connexion
          </button>
        </div>
      </div>
    </div>
  );
}

export default ResetPassword;