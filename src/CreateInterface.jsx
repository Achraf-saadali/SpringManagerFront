import { useState } from "react";
import { backend_springboot_URL } from './uri/uris.jsx';

export default function CrudInterface({ roleTocreate }) {
  const r = localStorage.getItem('role').toLowerCase();
  const token = localStorage.getItem("token");

  function generateUniqueNumber(min = 1000, max = 99999) {
    const stored = JSON.parse(localStorage.getItem("usedNumbers") || "[]");
    const usedNumbers = new Set(stored);
    let num;
    do {
      num = Math.floor(Math.random() * (max - min + 1)) + min;
    } while (usedNumbers.has(num));
    usedNumbers.add(num);
    localStorage.setItem("usedNumbers", JSON.stringify([...usedNumbers]));
    return num;
  }

  const code = roleTocreate === 'CLIENT' ? "Code Client" : "Code Comptable";
  const jsonCode = roleTocreate === 'CLIENT' ? "clientCode" : "comptableCode";

  const [userEmail, setUserEmail] = useState('');
  const [userName, setUserName] = useState('');
  const [userPassword, setUserPassword] = useState('');
  const [codeCredentials, setCode] = useState('');
  const [status, setStatus] = useState('');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [codeGenerated, setCodeGenerated] = useState(false);

  const generateCode = () => {
    let value = roleTocreate === 'CLIENT' ? 'CL-' : 'CO-';
    const number = generateUniqueNumber(1000, 99999);
    value += number;
    setCode(value);
    setCodeGenerated(true);
  };

  const create = async () => {
    if (!userName || !userEmail || !userPassword || !codeCredentials) {
      setMessage('Veuillez remplir tous les champs');
      setStatus('error');
      return;
    }

    setLoading(true);
    const data = jsonCode === 'clientCode'
      ? { userEmail, userPassword, userName, userRole: roleTocreate, clientCode: codeCredentials }
      : { userEmail, userPassword, userName, userRole: roleTocreate, comptableCode: codeCredentials };

    try {
      const result = await backend_springboot_URL.post(`/${r}/create-role`, data, {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json"
        }
      });

      const { status: res_status, message: res_message } = result.data;
      setMessage(res_message);
      setStatus(res_status);

      if (res_status === 'success') {
        setUserEmail('');
        setUserName('');
        setUserPassword('');
        setCode('');
        setCodeGenerated(false);
      }
    } catch (err) {
      setStatus('error');
      setMessage(err.response?.data?.message || 'Erreur lors de la création');
    } finally {
      setLoading(false);
    }
  };

  const roleTitle = roleTocreate === 'CLIENT' ? 'Client' : 'Comptable';

  return (
    <div className="form-container">
      <div className="page-header">
        <h1 className="page-title">Créer un {roleTitle}</h1>
        <p className="page-subtitle">Nouveau compte {roleTitle.toLowerCase()}</p>
      </div>

      <form onSubmit={(e) => { e.preventDefault(); create(); }}>
        <div className="form-row">
          <div className="form-group">
            <label className="form-label">Nom d'utilisateur</label>
            <input
              type="text"
              className="input"
              placeholder="Nom complet"
              value={userName}
              onChange={(e) => setUserName(e.target.value)}
              disabled={loading}
              required
            />
          </div>
          <div className="form-group">
            <label className="form-label">Email</label>
            <input
              type="email"
              className="input"
              placeholder="email@exemple.com"
              value={userEmail}
              onChange={(e) => setUserEmail(e.target.value)}
              disabled={loading}
              required
            />
          </div>
        </div>

        <div className="form-group">
          <label className="form-label">Mot de passe</label>
          <input
            type="password"
            className="input"
            placeholder="••••••••"
            value={userPassword}
            onChange={(e) => setUserPassword(e.target.value)}
            disabled={loading}
            required
          />
        </div>

        <div className="form-group">
          <label className="form-label">{code}</label>
          <div style={{ display: 'flex', gap: 12 }}>
            <input
              type="text"
              className="input"
              readOnly
              placeholder="Cliquez sur Générer"
              value={codeCredentials}
              style={{ flex: 1 }}
            />
            <button
              type="button"
              onClick={generateCode}
              disabled={loading || codeGenerated}
              className="btn btn-secondary"
            >
              {codeGenerated ? 'Généré' : 'Générer'}
            </button>
          </div>
        </div>

        {message && (
          <div className={`status-message ${status === 'success' ? 'status-success' : 'status-error'}`}>
            {message}
          </div>
        )}

        <div className="form-actions">
          <button
            type="submit"
            disabled={loading || !codeGenerated}
            className="btn btn-primary"
          >
            {loading ? (
              <>
                <span className="loading-spinner"></span>
                Création...
              </>
            ) : (
              `Créer le ${roleTitle}`
            )}
          </button>
        </div>
      </form>
    </div>
  );
}
