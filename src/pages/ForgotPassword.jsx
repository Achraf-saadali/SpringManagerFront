import React, { useState, useEffect } from 'react';
import { backend_springboot_URL } from '../uri/uris.jsx';
import { useNavigate, useSearchParams } from 'react-router-dom';

function ForgotPassword() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const tokenFromUrl = searchParams.get('pwdToken');

  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const [isResetMode, setIsResetMode] = useState(false);
  const [token, setToken] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [tokenVerified, setTokenVerified] = useState(false);
  const [verifyingToken, setVerifyingToken] = useState(false);

  useEffect(() => {
    if (tokenFromUrl) {
      setToken(tokenFromUrl);
      setIsResetMode(true);
      verifyResetToken(tokenFromUrl);
    }
  }, [tokenFromUrl]);

  const verifyResetToken = async (tokenToVerify) => {
    setVerifyingToken(true);
    setError('');
    
    try {
      const response = await backend_springboot_URL.post('/auth/verify-reset-token', {
        "pwdToken": tokenToVerify
      });
      const {status , message} = response.data ;

      if (status === 200) {
        setTokenVerified(true);
        setMessage('Token valide. Vous pouvez maintenant réinitialiser votre mot de passe.');
      } else {
        setTokenVerified(false);
        setError(message);
      }
    } catch (err) {
      setTokenVerified(false);
      setError(err.response?.data?.message || 'Token invalide ou expiré.');
    } finally {
      setVerifyingToken(false);
    }
  };

  const handleRequestReset = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setMessage('');

    if (!email) {
      setError('Veuillez entrer votre adresse email.');
      setLoading(false);
      return;
    }

    try {
      const response = await backend_springboot_URL.post('/auth/forgot-password', {
        email: email
      });

      setMessage(response.data.message || 'Un email de réinitialisation a été envoyé à votre adresse.');
      setEmail('');
    } catch (err) {
      setError(err.response?.data?.message || 'Erreur lors de l\'envoi de l\'email.');
    } finally {
      setLoading(false);
    }
  };

  const handleResetPassword = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setMessage('');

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
      const response = await backend_springboot_URL.post('/auth/reset-password', {
        token: token,
        newPassword: newPassword
      });

      setMessage(response.data.message || 'Mot de passe réinitialisé avec succès !');
      setNewPassword('');
      setConfirmPassword('');
      
      setTimeout(() => {
        navigate('/');
      }, 2000);
    } catch (err) {
      setError(err.response?.data?.message || 'Erreur lors de la réinitialisation du mot de passe.');
    } finally {
      setLoading(false);
    }
  };

  const switchToResetMode = () => {
    setIsResetMode(true);
    setError('');
    setMessage('');
  };

  const switchToRequestMode = () => {
    setIsResetMode(false);
    setToken('');
    setNewPassword('');
    setConfirmPassword('');
    setTokenVerified(false);
    setError('');
    setMessage('');
  };

  return (
    <div className="auth-page">
      <div className="auth-card">
        <div style={{ textAlign: 'center', marginBottom: '32px' }}>
          <div style={{ fontSize: '48px', marginBottom: '16px' }}>🔐</div>
          <h1 className="auth-title">
            {isResetMode ? 'Réinitialiser' : 'Mot de passe oublié'}
          </h1>
          <p style={{ color: 'var(--subtext)', fontSize: '14px', lineHeight: '1.5' }}>
            {isResetMode 
              ? 'Entrez votre nouveau mot de passe sécurisé' 
              : 'Entrez votre email pour recevoir un lien de réinitialisation'}
          </p>
        </div>

        {!isResetMode && (
          <form onSubmit={handleRequestReset}>
            <div className="form-group">
              <label htmlFor="email" className="form-label">Adresse Email</label>
              <input
                type="email"
                id="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="votre.email@exemple.com"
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
                    Envoi...
                  </span>
                ) : (
                  '📧 Envoyer le lien'
                )}
              </button>
            </div>

            <div style={{ textAlign: 'center', marginTop: '20px' }}>
              <button 
                type="button"
                onClick={switchToResetMode} 
                style={{
                  background: 'none',
                  border: 'none',
                  color: 'var(--subtext)',
                  fontSize: '13px',
                  cursor: 'pointer',
                  textDecoration: 'underline'
                }}
              >
                J'ai déjà un code de réinitialisation
              </button>
            </div>
          </form>
        )}

        {isResetMode && (
          <div>
            {verifyingToken && (
              <div style={{ textAlign: 'center', padding: '32px' }}>
                <div className="loading-text">
                  <span className="loading-spinner"></span>
                  Vérification du token...
                </div>
              </div>
            )}

            {!verifyingToken && !tokenVerified && (
              <form onSubmit={(e) => { e.preventDefault(); verifyResetToken(token); }}>
                <div className="form-group">
                  <label htmlFor="token" className="form-label">Code de Réinitialisation</label>
                  <input
                    type="text"
                    id="token"
                    value={token}
                    onChange={(e) => setToken(e.target.value)}
                    placeholder="Entrez le code reçu par email"
                    className="input"
                    required
                  />
                </div>

                <div className="form-actions">
                  <button
                    type="submit"
                    disabled={!token || loading}
                    className="btn btn-primary"
                    style={{ width: '100%' }}
                  >
                    🔍 Vérifier le code
                  </button>
                </div>
              </form>
            )}

            {!verifyingToken && tokenVerified && (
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
            )}

            <div style={{ textAlign: 'center', marginTop: '20px' }}>
              <button 
                type="button"
                onClick={switchToRequestMode} 
                style={{
                  background: 'none',
                  border: 'none',
                  color: 'var(--subtext)',
                  fontSize: '13px',
                  cursor: 'pointer',
                  textDecoration: 'underline'
                }}
              >
                ← Retour à la demande
              </button>
            </div>
          </div>
        )}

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

export default ForgotPassword;