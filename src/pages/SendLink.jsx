import React, { useState } from 'react';
import { backend_springboot_URL } from '../uri/uris.jsx';
import { useNavigate, useSearchParams } from 'react-router-dom';

function SendResetLink() {
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [emailSent, setEmailSent] = useState(false);
  const [error, setError] = useState('');
  const [pwdToken, setPwdToken] = useState('');
  const [role, setRole] = useState('');
  const [searchParams] = useSearchParams();

  const isValidEmail = (email) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  };

  const handleSendResetLink = async (e) => {
    e.preventDefault();
    setError('');

    if (!email) {
      setError('Veuillez entrer votre adresse email.');
      return;
    }

    if (!role) {
      setError('Veuillez sélectionner un rôle.');
      return;
    }

    if (!isValidEmail(email)) {
      setError('Veuillez entrer une adresse email valide.');
      return;
    }

    setLoading(true);

    try {
      const response = await backend_springboot_URL.post('/auth/test?email=' + email + '&role=' + role);

      const { pwDToken, message } = response.data;
      setPwdToken(pwDToken);

      console.log('Response:', response.data);

      if (pwDToken) {
        setEmailSent(true);
        searchParams.set('pwdToken', pwDToken);
        setError('');
      } else if (message) {
        setError(message);
      }
    } catch (err) {
      console.error('Error:', err);
      setError(
        err.response?.data?.message ||
          "Erreur lors de l'envoi de l'email. Veuillez réessayer."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleResendEmail = () => {
    setEmailSent(false);
    setError('');
  };

  const getRoleIcon = (r) => {
    switch(r) {
      case 'ADMIN': return '👑';
      case 'CLIENT': return '👤';
      case 'COMPTABLE': return '🧮';
      default: return '👤';
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-card">
        {!emailSent ? (
          <>
            <div style={{ textAlign: 'center', marginBottom: '32px' }}>
              <div style={{ fontSize: '56px', marginBottom: '16px' }}>📧</div>
              <h1 className="auth-title">Mot de passe oublié ?</h1>
              <p style={{ color: 'var(--subtext)', fontSize: '14px', lineHeight: '1.6' }}>
                Entrez votre adresse email et sélectionnez votre rôle pour recevoir un lien de réinitialisation.
              </p>
            </div>

            <form onSubmit={handleSendResetLink}>
              <div className="form-group">
                <label htmlFor="email" className="form-label">Adresse Email</label>
                <input
                  type="email"
                  id="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="exemple@email.com"
                  className="input"
                  disabled={loading}
                  autoFocus
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label">Sélectionnez votre rôle</label>
                <div className="checkbox-group" style={{ justifyContent: 'center' }}>
                  {['ADMIN', 'CLIENT', 'COMPTABLE'].map((r) => (
                    <label 
                      key={r}
                      className="checkbox-label"
                      style={{
                        padding: '12px 16px',
                        borderRadius: '10px',
                        border: role === r ? '2px solid var(--accent-solid)' : '2px solid var(--border)',
                        backgroundColor: role === r ? 'rgba(102, 126, 234, 0.1)' : 'transparent',
                        cursor: 'pointer',
                        transition: 'all 0.2s ease'
                      }}
                    >
                      <input
                        type="checkbox"
                        checked={role === r}
                        onChange={() => setRole(role === r ? '' : r)}
                        className="checkbox-input"
                        disabled={loading}
                        style={{ display: 'none' }}
                      />
                      <span style={{ fontSize: '18px', marginRight: '8px' }}>{getRoleIcon(r)}</span>
                      <span style={{ 
                        fontWeight: role === r ? '700' : '500',
                        color: role === r ? 'var(--accent-solid)' : 'var(--text)'
                      }}>
                        {r}
                      </span>
                    </label>
                  ))}
                </div>
              </div>

              {error && (
                <div className="status-message status-error">
                  <span>⚠️</span>
                  <span>{error}</span>
                </div>
              )}

              <div className="form-actions">
                <button
                  type="submit"
                  disabled={loading || !email || !role}
                  className="btn btn-primary"
                  style={{ width: '100%' }}
                >
                  {loading ? (
                    <span className="loading-text">
                      <span className="loading-spinner"></span>
                      Envoi en cours...
                    </span>
                  ) : (
                    '📧 Envoyer le lien'
                  )}
                </button>
              </div>

              <div className="card" style={{ 
                padding: '16px', 
                marginTop: '20px',
                backgroundColor: 'rgba(102, 126, 234, 0.05)',
                border: '1px solid rgba(102, 126, 234, 0.2)'
              }}>
                <div style={{ display: 'flex', alignItems: 'flex-start', gap: '12px' }}>
                  <span style={{ fontSize: '18px' }}>ℹ️</span>
                  <p style={{ 
                    color: 'var(--subtext)', 
                    fontSize: '13px', 
                    lineHeight: '1.5',
                    margin: 0
                  }}>
                    Vous recevrez un email contenant un lien sécurisé valable pendant 10-12 minutes.
                  </p>
                </div>
              </div>
            </form>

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
          </>
        ) : (
          <>
            <div style={{ textAlign: 'center', marginBottom: '32px' }}>
              <div style={{ 
                backgroundColor: 'rgba(72, 187, 120, 0.1)',
                width: '80px',
                height: '80px',
                borderRadius: '50%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                margin: '0 auto 20px',
                border: '3px solid var(--success)'
              }}>
                <span style={{ fontSize: '40px' }}>✓</span>
              </div>
              <h1 className="auth-title">Email envoyé !</h1>
              <p style={{ color: 'var(--subtext)', fontSize: '14px', marginBottom: '8px' }}>
                Nous avons envoyé un lien de réinitialisation à :
              </p>
              <p style={{ 
                fontSize: '16px', 
                color: 'var(--accent-solid)', 
                fontWeight: '600',
                marginBottom: '8px'
              }}>
                {email}
              </p>
              <div style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '8px',
                padding: '6px 12px',
                backgroundColor: 'var(--muted)',
                borderRadius: '20px',
                fontSize: '13px',
                fontWeight: '600'
              }}>
                <span>{getRoleIcon(role)}</span>
                <span>{role}</span>
              </div>
            </div>

            <div className="card" style={{ 
              padding: '24px', 
              marginBottom: '24px',
              backgroundColor: 'var(--muted)'
            }}>
              {[
                { step: 1, text: 'Vérifiez votre boîte de réception' },
                { step: 2, text: 'Cliquez sur le lien de réinitialisation' },
                { step: 3, text: 'Créez votre nouveau mot de passe' }
              ].map((item, index) => (
                <div 
                  key={item.step}
                  style={{ 
                    display: 'flex', 
                    alignItems: 'center', 
                    gap: '16px',
                    marginBottom: index < 2 ? '16px' : 0,
                    animation: `slideIn 0.5s ease ${index * 0.1}s forwards`,
                    opacity: 0
                  }}
                >
                  <div style={{
                    background: 'var(--accent)',
                    color: 'white',
                    width: '32px',
                    height: '32px',
                    borderRadius: '50%',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: '14px',
                    fontWeight: '700',
                    flexShrink: 0
                  }}>
                    {item.step}
                  </div>
                  <p style={{ 
                    color: 'var(--text)', 
                    fontSize: '14px', 
                    fontWeight: '500',
                    margin: 0
                  }}>
                    {item.text}
                  </p>
                </div>
              ))}
            </div>

            <div className="status-message status-warning" style={{ marginBottom: '24px' }}>
              <span>⏱️</span>
              <span>Le lien expire dans 10-12 minutes</span>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', marginBottom: '24px' }}>
              <button 
                onClick={handleResendEmail} 
                className="btn btn-ghost"
                style={{ width: '100%' }}
              >
                🔄 Renvoyer l'email
              </button>
              <button 
                onClick={() => navigate('/')} 
                className="btn btn-primary"
                style={{ width: '100%' }}
              >
                Retour à la connexion
              </button>
            </div>

            <div className="card" style={{ 
              padding: '16px', 
              textAlign: 'center',
              backgroundColor: 'var(--muted)'
            }}>
              <p style={{ 
                color: 'var(--subtext)', 
                fontSize: '13px', 
                lineHeight: '1.5',
                margin: 0
              }}>
                💡 Vous n'avez pas reçu l'email ? Vérifiez votre dossier spam ou courrier indésirable.
              </p>
            </div>
          </>
        )}
      </div>

      <style>{`
        @keyframes slideIn {
          from {
            opacity: 0;
            transform: translateX(-20px);
          }
          to {
            opacity: 1;
            transform: translateX(0);
          }
        }
      `}</style>
    </div>
  );
}

export default SendResetLink;