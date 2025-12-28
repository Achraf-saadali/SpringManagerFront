import { backend_springboot_URL } from './uri/uris.jsx';
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Admin, Client, Comptable } from './DataClasses.js';

function Authenticate() {
  const navigate = useNavigate();
  
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [clientCode, setClientCode] = useState('');
  const [comptableCode, setComptableCode] = useState('');
  const [error, setError] = useState('');
  const [role, setRole] = useState('ADMIN');
  const [loading, setLoading] = useState(false);

  const handleCheckboxChange = () => {
    const checkComptable = document.getElementById("Comptable");
    const checkClient = document.getElementById("Client");

    if (checkComptable.checked) {
      setRole('COMPTABLE');
      checkClient.checked = false;
    } else if (checkClient.checked) {
      setRole('CLIENT');
      checkComptable.checked = false;
    } else {
      setRole('ADMIN');
      setClientCode('');
      setComptableCode('');
    }
  };

  const authenticateUser = async (user) => {
    try {
      const result = await backend_springboot_URL.post('/auth/login', user);
      return result.data;
    } catch (error) {
      setError(error.response?.data?.message || error.message || "Erreur d'authentification");
      throw error;
    }
  };

  const authenticateAdmin = () => authenticateUser(new Admin(email, password));
  const authenticateClient = () => authenticateUser(new Client(email, password, clientCode));
  const authenticateComptable = () => authenticateUser(new Comptable(email, password, comptableCode));

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      let response;
      switch (role) {
        case 'ADMIN': response = await authenticateAdmin(); break;
        case 'CLIENT': response = await authenticateClient(); break;
        case 'COMPTABLE': response = await authenticateComptable(); break;
        default: throw new Error('Rôle invalide');
      }

      const { token, message, userRole } = response;

      if (token) {
        localStorage.setItem("token", token);
        localStorage.setItem("role", userRole);
        localStorage.setItem("code",comptableCode ? comptableCode :clientCode ? clientCode :'');
        navigate("/dashboard");
      } else if (message) {
        setError(message);
      }
    } catch (error) {
      console.error("Login failed:", error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-card">
        <h1 className="auth-title">Invoice Manager</h1>
        <p className="auth-subtitle">Connectez-vous à votre compte</p>

        <form onSubmit={handleLogin}>
          <div className="form-group">
            <label className="form-label">Email</label>
            <input
              type="email"
              className="input"
              placeholder="votre@email.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label">Mot de passe</label>
            <input
              type="password"
              className="input"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
            <div style={{ marginTop: 8, textAlign: 'right' }}>
              <button
                type="button"
                onClick={() => navigate('/send-link')}
                style={{
                  background: 'none',
                  border: 'none',
                  color: '#666',
                  fontSize: 13,
                  cursor: 'pointer',
                  textDecoration: 'underline'
                }}
              >
                Mot de passe oublié?
              </button>
            </div>
          </div>

          <div className="checkbox-group">
            <label className="checkbox-label">
              <input
                type="checkbox"
                id="Comptable"
                onChange={handleCheckboxChange}
                className="checkbox-input"
              />
              Comptable
            </label>
            <label className="checkbox-label">
              <input
                type="checkbox"
                id="Client"
                onChange={handleCheckboxChange}
                className="checkbox-input"
              />
              Client
            </label>
          </div>

          <div className="conditional">
            {role === 'CLIENT' && (
              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label">Code Client</label>
                <input
                  type="text"
                  className="input"
                  value={clientCode}
                  onChange={(e) => setClientCode(e.target.value)}
                  placeholder="CL-XXXXX"
                  required
                />
              </div>
            )}

            {role === 'COMPTABLE' && (
              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label">Code Comptable</label>
                <input
                  type="text"
                  className="input"
                  value={comptableCode}
                  onChange={(e) => setComptableCode(e.target.value)}
                  placeholder="CO-XXXXX"
                  required
                />
              </div>
            )}

            {role === 'ADMIN' && (
              <div style={{ textAlign: 'center', color: '#666', fontSize: 14 }}>
                Mode Administrateur
              </div>
            )}
          </div>

          <button
            type="submit"
            className="btn btn-primary"
            disabled={loading}
            style={{ width: '100%' }}
          >
            {loading ? (
              <>
                <span className="loading-spinner"></span>
                Connexion...
              </>
            ) : (
              'Se connecter'
            )}
          </button>
        </form>

        {error && (
          <div className="status-message status-error">
            {error}
          </div>
        )}
      </div>
    </div>
  );
}

export default Authenticate;
