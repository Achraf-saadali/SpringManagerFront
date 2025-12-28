import React, { useEffect, useState, useRef } from 'react';
import { backend_springboot_URL } from '../uri/uris.jsx';
import CrudInterface from '../CreateInterface.jsx';
import { DeleteInterface } from '../DeleteInterface.jsx';

function ComptablesPage() {
  const [comptables, setComptables] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const storedRole = (localStorage.getItem('role') || '').toLowerCase() || 'admin';
  const userRoles = storedRole;

  useEffect(() => {
    const fetchComptables = async () => {
      try {
        setLoading(true);
        const token = localStorage.getItem('token');
        const response = await backend_springboot_URL.get('/comptable/all', {
          headers: { Authorization: `Bearer ${token}` }
        });
        setComptables(response.data || []);
        console.log("hello this is the response  ", JSON.stringify(response.data));
      } catch (err) {
        setError(err.response?.data?.message || 'Erreur lors du chargement des comptables');
      } finally {
        setLoading(false);
      }
    };
    fetchComptables();
  }, []);

  const refresh = () => {
    setLoading(true);
    backend_springboot_URL.get('/comptable/all', { 
      headers: { Authorization: `Bearer ${localStorage.getItem('token')}` } 
    })
      .then(res => setComptables(res.data || []))
      .catch(err => setError(err.response?.data?.message || 'Erreur'))
      .finally(() => setLoading(false));
  };

  const [showCreate, setShowCreate] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [editValues, setEditValues] = useState({});
  const [searchQuery, setSearchQuery] = useState('');
  const searchTimeoutRef = useRef(null);

  const startEdit = (c) => {
    setEditingId(c.userId);
    setEditValues({ 
      userName: c.userName, 
      userEmail: c.userEmail, 
      phone: c.phone 
    });
  };

  const cancelEdit = () => { 
    setEditingId(null); 
    setEditValues({}); 
  };

  const saveEdit = async (id) => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      const orig = comptables.find(c => c.userId === id) || {};
      const payload = {
        ...orig,
        userName: editValues.userName || orig.userName,
        userEmail: editValues.userEmail || orig.userEmail,
        phone: editValues.phone || orig.phone,
      };
      await backend_springboot_URL.post(`/${userRoles}/modify-role`, payload, { 
        headers: { Authorization: `Bearer ${token}` } 
      });
      cancelEdit();
      refresh();
    } catch (err) {
      setError(err.response?.data?.message || 'Erreur lors de la modification');
    } finally { 
      setLoading(false); 
    }
  };

  const handleSearchChange = (value) => {
    setSearchQuery(value);
    
    // Effacer le timeout précédent
    if (searchTimeoutRef.current) clearTimeout(searchTimeoutRef.current);
    
    const query = (value || '').trim();
    
    // Si la recherche est vide, rafraîchir avec tous les comptables
    if (!query) {
      refresh();
      return;
    }

    // Sinon, faire une recherche avec délai
    searchTimeoutRef.current = setTimeout(async () => {
      try {
        setLoading(true);
        setError(null);
        const token = localStorage.getItem('token');
        
        // ✅ CORRECTION: Utiliser GET à la place de POST
        const resp = await backend_springboot_URL.get('/comptable/some', {
          params: { 
            query, 
            page: 0, 
            size: 50, 
            sortBy: 'userName', 
            direction: 'asc' 
          },
          headers: { Authorization: `Bearer ${token}` }
        });
        
        // Extraire les données correctement
        const results = resp.data?.content || resp.data || [];
        setComptables(Array.isArray(results) ? results : []);
      } catch (err) {
        console.error('Erreur recherche:', err);
        setError(err.response?.data?.message || 'Erreur lors de la recherche');
      } finally {
        setLoading(false);
      }
    }, 400);
  };

  useEffect(() => {
    return () => { 
      if (searchTimeoutRef.current) clearTimeout(searchTimeoutRef.current); 
    };
  }, []);

  if (loading && comptables.length === 0) {
    return (
      <div className="card">
        <div className="loading-text">
          <span className="loading-spinner"></span>
          Chargement des comptables...
        </div>
      </div>
    );
  }

  return (
    <div className="card" style={{ padding: 24 }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
        <div>
          <h1 className="page-title">Comptables</h1>
          <p className="page-subtitle">{comptables.length} comptable(s)</p>
        </div>
        <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
          <input
            className="input"
            placeholder="Rechercher par nom d'utilisateur..."
            value={searchQuery}
            onChange={e => handleSearchChange(e.target.value)}
            style={{ minWidth: 220 }}
          />
          <button className="btn btn-primary" onClick={() => setShowCreate(v => !v)}>
            {showCreate ? 'Fermer' : 'Ajouter un comptable'}
          </button>
        </div>
      </div>

      {showCreate && (
        <div style={{ marginTop: 16, marginBottom: 18 }} className="card">
          <CrudInterface roleTocreate={'COMPTABLE'} />
        </div>
      )}

      {editingId && (
        <div style={{ marginTop: 16, marginBottom: 18 }} className="card">
          <h2 style={{ marginTop: 0 }}>Modifier le comptable</h2>
          <form onSubmit={(e) => { e.preventDefault(); saveEdit(editingId); }}>
            <div className="form-row">
              <div className="form-group">
                <label className="form-label">Nom d'utilisateur</label>
                <input 
                  className="input" 
                  value={editValues.userName || ''} 
                  onChange={e => setEditValues(v => ({ ...v, userName: e.target.value }))} 
                  required 
                />
              </div>
              <div className="form-group">
                <label className="form-label">Email</label>
                <input 
                  type="email" 
                  className="input" 
                  value={editValues.userEmail || ''} 
                  onChange={e => setEditValues(v => ({ ...v, userEmail: e.target.value }))} 
                  required 
                />
              </div>
            </div>
            <div className="form-group">
              <label className="form-label">Téléphone</label>
              <input 
                className="input" 
                value={editValues.phone || ''} 
                onChange={e => setEditValues(v => ({ ...v, phone: e.target.value }))} 
              />
            </div>
            <div className="form-group">
              <label className="form-label">Code (immutable)</label>
              <input 
                className="input" 
                readOnly 
                value={(comptables.find(x => x.userId === editingId) || {}).codeComptable || ''} 
              />
            </div>
            <div className="form-actions">
              <button type="button" className="btn btn-secondary" onClick={cancelEdit}>
                Annuler
              </button>
              <button type="submit" className="btn btn-primary">
                Enregistrer
              </button>
            </div>
          </form>
        </div>
      )}

      {error && (
        <div className="status-message status-error">{error}</div>
      )}

      {!error && comptables.length === 0 && (
        <div className="empty-state">
          <div className="empty-state-icon">👤</div>
          <h3 className="empty-state-title">Aucun comptable</h3>
          <p className="empty-state-text">Commencez par ajouter un comptable.</p>
        </div>
      )}

      {comptables.length > 0 && (
        <div className="table-container" style={{ marginTop: 12 }}>
          <table className="bw-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Nom</th>
                <th>Email</th>
                <th>Code</th>
                <th>Téléphone</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {comptables.map((c) => (
                <tr key={c.userId}>
                  <td>{c.userId}</td>
                  <td style={{ fontWeight: 500 }}>
                    {editingId === c.userId ? (
                      <input 
                        className="input" 
                        value={editValues.userName || ''} 
                        onChange={e => setEditValues(v => ({ ...v, userName: e.target.value }))} 
                      />
                    ) : (
                      c.userName
                    )}
                  </td>
                  <td>
                    {editingId === c.userId ? (
                      <input 
                        className="input" 
                        value={editValues.userEmail || ''} 
                        onChange={e => setEditValues(v => ({ ...v, userEmail: e.target.value }))} 
                      />
                    ) : (
                      c.userEmail
                    )}
                  </td>
                  <td><span className="mono">{c.codeComptable}</span></td>
                  <td>
                    {editingId === c.userId ? (
                      <input 
                        className="input" 
                        value={editValues.phone || ''} 
                        onChange={e => setEditValues(v => ({ ...v, phone: e.target.value }))} 
                      />
                    ) : (
                      c.phone || '—'
                    )}
                  </td>
                  <td>
                    {editingId === c.userId ? (
                      <>
                        <button className="btn btn-primary btn-sm" onClick={() => saveEdit(c.userId)}>
                          Enregistrer
                        </button>
                        <button className="btn btn-secondary btn-sm" onClick={cancelEdit}>
                          Annuler
                        </button>
                      </>
                    ) : (
                      <>
                        <button className="btn btn-secondary btn-sm" onClick={() => startEdit(c)}>
                          Modifier
                        </button>
                        <button className="btn btn-danger btn-sm" onClick={async () => {
                          if (!window.confirm('Confirmer la suppression ?')) return;
                          try {
                            setLoading(true);
                            const token = localStorage.getItem('token');
                            const code = c.codeComptable || c.code || '';
                            const userRole = c.userRole || 'COMPTABLE';
                            await backend_springboot_URL.post(
                              `/${userRoles}/delete-role?userRole=${userRole}`, 
                              code, 
                              { headers: { Authorization: `Bearer ${token}` } }
                            );
                            refresh();
                          } catch (err) {
                            setError(err.response?.data?.message || 'Erreur lors de la suppression');
                          } finally { 
                            setLoading(false); 
                          }
                        }}>
                          Supprimer
                        </button>
                      </>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

export default ComptablesPage;