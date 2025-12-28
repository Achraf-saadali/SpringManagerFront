import React, { useEffect, useState, useRef } from 'react';
import { backend_springboot_URL } from '../uri/uris.jsx';
import CrudInterface from '../CreateInterface.jsx';
import { DeleteInterface } from '../DeleteInterface.jsx';

function ClientsPage() {
  const [clients, setClients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const storedRole = (localStorage.getItem('role') || '').toLowerCase() || 'admin';
  const userRoles = storedRole;

  useEffect(() => {
    const fetchClients = async () => {
      try {
        setLoading(true);
        const token = localStorage.getItem('token');
        const response = await backend_springboot_URL.get('/client/all', {
          headers: { Authorization: `Bearer ${token}` }
        });
        setClients(response.data || []);
      } catch (err) {
        setError(err.response?.data?.message || 'Erreur lors du chargement des clients');
      } finally {
        setLoading(false);
      }
    };
    fetchClients();
  }, []);

  const refresh = () => {
    setLoading(true);
    backend_springboot_URL.get('/client/all', { headers: { Authorization: `Bearer ${localStorage.getItem('token')}` } })
      .then(res => setClients(res.data || []))
      .catch(err => setError(err.response?.data?.message || 'Erreur'))
      .finally(() => setLoading(false));
  };

  console.log("DATA FROM CLIENTS ", JSON.stringify(clients));

  const [showCreate, setShowCreate] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [editValues, setEditValues] = useState({});
  const [searchQuery, setSearchQuery] = useState('');
  const searchTimeoutRef = useRef(null);

  const startEdit = (client) => {
    setEditingId(client.userId);
    setEditValues({ userName: client.userName, userEmail: client.userEmail, phone: client.phone });
  };

  const cancelEdit = () => { 
    setEditingId(null); 
    setEditValues({}); 
  };

  const saveEdit = async (id) => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      const orig = clients.find(c => c.userId === id) || {};
      const payload = {
        ...orig,
        userName: editValues.userName,
        userEmail: editValues.userEmail,
        phone: editValues.phone,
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

    // Si la recherche est vide, rafraîchir avec tous les clients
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
        const resp = await backend_springboot_URL.get('/client/some', {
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
        setClients(Array.isArray(results) ? results : []);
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

  if (loading) {
    return (
      <div className="card">
        <div className="loading-text">
          <span className="loading-spinner"></span>
          Chargement des clients...
        </div>
      </div>
    );
  }

  return (
    <div className="card" style={{ padding: 24 }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
        <div>
          <h1 className="page-title">Clients</h1>
          <p className="page-subtitle">{clients.length} client(s)</p>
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
            {showCreate ? 'Fermer' : 'Ajouter un client'}
          </button>
        </div>
      </div>

      {showCreate && (
        <div style={{ marginTop: 16, marginBottom: 18 }} className="card">
          <CrudInterface roleTocreate={'CLIENT'} />
        </div>
      )}

      {editingId && (
        <div style={{ marginTop: 16, marginBottom: 18 }} className="card">
          <h2 style={{ marginTop: 0 }}>Modifier le client</h2>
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
                value={(clients.find(c => c.userId === editingId) || {}).clientCode || ''} 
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

      {!error && clients.length === 0 && (
        <div className="empty-state">
          <div className="empty-state-icon">👥</div>
          <h3 className="empty-state-title">Aucun client</h3>
          <p className="empty-state-text">Commencez par ajouter un client.</p>
        </div>
      )}

      {clients.length > 0 && (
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
              {clients.map((client) => (
                <tr key={client.userId}>
                  <td>{client.userId}</td>
                  <td style={{ fontWeight: 500 }}>{client.userName}</td>
                  <td>{client.userEmail}</td>
                  <td><span className="mono">{client.clientCode}</span></td>
                  <td>{client.phone || '—'}</td>
                  <td>
                    {editingId === client.userId ? (
                      <>
                        <button className="btn btn-primary btn-sm" onClick={() => saveEdit(client.userId)}>
                          Enregistrer
                        </button>
                        <button className="btn btn-secondary btn-sm" onClick={cancelEdit}>
                          Annuler
                        </button>
                      </>
                    ) : (
                      <>
                        <button className="btn btn-secondary btn-sm" onClick={() => startEdit(client)}>
                          Modifier
                        </button>
                        <button className="btn btn-danger btn-sm" onClick={async () => {
                          if (!window.confirm('Confirmer la suppression ?')) return;
                          try {
                            setLoading(true);
                            const token = localStorage.getItem('token');
                            const code = client.codeClient || client.clientCode || client.code || '';
                            const userRole = client.userRole || 'CLIENT';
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

export default ClientsPage;