import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { backend_springboot_URL } from '../uri/uris.jsx';

function CreateInvoicePage({ role }) {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    clientCode: '',
    phone: '',
    date: new Date().toISOString().split('T')[0],
    amount: 0,
    items: []
  });
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);
  const [products, setProducts] = useState([]);
  const [selectedProductId, setSelectedProductId] = useState('');
  const [selectedQty, setSelectedQty] = useState(1);
  const storedRole = (localStorage.getItem('role') || role || 'comptable').toLowerCase();
  const userRoles = storedRole;

  const canToggleComptable = storedRole === 'admin';
  const [target, setTarget] = useState('client');

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const token = localStorage.getItem('token');
        const resp = await backend_springboot_URL.get('/produits/all', { headers: { Authorization: `Bearer ${token}` } });
        setProducts(resp.data || []);
      } catch (err) {
        console.error('Error loading products', err);
      }
    };
    fetchProducts();
  }, []);

  useEffect(() => {
    const total = (formData.items || []).reduce((s, it) => s + (it.quantity * (it.unitPrice || 0)), 0);
    setFormData(fd => ({ ...fd, amount: total }));
  }, [formData.items]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const token = localStorage.getItem('token');

      const prefix = target === 'client' ? 'Cl-' : 'Co-';
      const code = `${prefix}${formData.clientCode || ''}`;

      const typeFacture = target === 'client' ? 'CLIENT' : 'COMPTABLE';

      const produitCommandes = (formData.items || []).map(item => ({
        produit: {
          idProduit: item.productId
        },
        quantiteCommandes: item.quantity
      }));

      const payload = {
        code,
        typeFacture,
        prixFacture: formData.amount,
        produitCommandes
      };

      console.log("the inoivce is here catch ....",JSON.stringify(payload));

      await backend_springboot_URL.post(`/facture/create`, payload, {
        headers: { Authorization: `Bearer ${token}` }
      });
      navigate('/invoices');
    } catch (err) {
      setError(err.response?.data?.message || 'Erreur lors de la création de la facture');
    } finally {
      setLoading(false);
    }
  };

  const addSelectedProduct = () => {
    if (!selectedProductId) return;
    const prod = products.find(p => String(p.idProduit || p.id) === String(selectedProductId));
    if (!prod) return;
    const available = Number(prod.quantiteStock ?? prod.stock ?? prod.quantity ?? Infinity);
    const qty = Number(selectedQty) || 1;
    const existing = (formData.items || []).reduce((s, it) => s + (String(it.productId) === String(prod.idProduit || prod.id) ? Number(it.quantity) : 0), 0);
    if (qty + existing > available) {
      setError(`Quantité indisponible. Stock disponible: ${available} (déjà ajouté: ${existing})`);
      return;
    }
    const item = {
      productId: prod.idProduit || prod.id,
      name: prod.name || prod.libelle || '',
      quantity: qty,
      unitPrice: Number(prod.prixUnitaire || prod.price || 0)
    };
    setFormData(fd => ({ ...fd, items: [...(fd.items || []), item] }));
    setSelectedProductId('');
    setSelectedQty(1);
    setError(null);
  };

  const removeItem = (index) => {
    setFormData(fd => ({ ...fd, items: fd.items.filter((_, i) => i !== index) }));
  };

  return (
    <div className="form-container">
      <div className="page-header">
        <h1 className="page-title">Créer une Facture</h1>
        <p className="page-subtitle">Nouvelle facture client</p>
      </div>

      {error && (
        <div className="status-message status-error">{error}</div>
      )}

      <form onSubmit={handleSubmit}>
        <div className="form-row">
          <div className="form-group">
            <label className="form-label">Code {target === 'client' ? 'Client' : 'Comptable'}</label>
            <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
              <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
                <button
                  type="button"
                  className={`btn ${target === 'client' ? 'btn-primary' : 'btn-secondary'}`}
                  onClick={() => setTarget('client')}
                >Client</button>
                <button
                  type="button"
                  className={`btn ${target === 'comptable' ? 'btn-primary' : 'btn-secondary'}`}
                  onClick={() => canToggleComptable && setTarget('comptable')}
                  disabled={!canToggleComptable}
                >Comptable</button>
              </div>
            </div>
            <div style={{ display: 'flex', marginTop: 8, alignItems: 'center' }}>
              <span style={{ padding: '8px 10px', background: '#f2f2f2', border: '1px solid #ddd', borderRight: 'none' }}>{target === 'client' ? 'Cl-' : 'Co-'}</span>
              <input
                type="text"
                name="clientCode"
                className="input"
                placeholder={target === 'client' ? 'Cl-12345' : 'Co-12345'}
                value={formData.clientCode}
                onChange={handleChange}
                required
                style={{ borderTopLeftRadius: 0, borderBottomLeftRadius: 0 }}
              />
            </div>
          </div>
          <div className="form-group">
            <label className="form-label">Téléphone</label>
            <input
              type="tel"
              name="phone"
              className="input"
              placeholder="Numéro de téléphone"
              value={formData.phone}
              onChange={handleChange}
            />
          </div>
          <div className="form-group">
            <label className="form-label">Date</label>
            <input
              type="date"
              name="date"
              className="input"
              value={formData.date}
              onChange={handleChange}
              required
            />
          </div>
        </div>

        <div style={{ marginTop: 8, marginBottom: 12, display: 'flex', gap: 8, alignItems: 'center' }}>
          <select className="input" value={selectedProductId} onChange={e => {
            setSelectedProductId(e.target.value);
            setSelectedQty(1);
            setError(null);
          }}>
            <option value="">-- Sélectionner un produit --</option>
            {products.map(p => (
              <option key={p.idProduit || p.id} value={p.idProduit || p.id}>{p.name || p.libelle}</option>
            ))}
          </select>
          {selectedProductId && (() => {
            const prod = products.find(p => String(p.idProduit || p.id) === String(selectedProductId));
            const available = prod ? (prod.quantiteStock ?? prod.stock ?? prod.quantity ?? null) : null;
            return available != null ? <div style={{ marginLeft: 8, color: '#666' }}>Stock: {available}</div> : null;
          })()}
          <input
            type="number"
            className="input"
            style={{ width: 100 }}
            min={1}
            value={selectedQty}
            onChange={e => {
              const raw = Number(e.target.value || 0);
              const prod = products.find(p => String(p.idProduit || p.id) === String(selectedProductId));
              const max = prod ? (prod.quantiteStock ?? prod.stock ?? prod.quantity ?? Infinity) : Infinity;
              let v = isNaN(raw) ? 1 : Math.max(1, Math.floor(raw));
              if (v > max) v = max;
              setSelectedQty(v);
            }}
            max={(() => {
              const prod = products.find(p => String(p.idProduit || p.id) === String(selectedProductId));
              return prod ? (prod.quantiteStock ?? prod.stock ?? prod.quantity ?? undefined) : undefined;
            })()}
          />
          <button type="button" className="btn btn-secondary" onClick={addSelectedProduct}>Ajouter</button>
        </div>

        <div className="form-group">
          <label className="form-label">Lignes de facture</label>
          <div className="card" style={{ padding: 12 }}>
            {formData.items.length === 0 && <div className="muted">Aucun produit ajouté</div>}
            {formData.items.length > 0 && (
              <table className="bw-table" style={{ width: '100%' }}>
                <thead>
                  <tr><th>Produit</th><th>Quantité</th><th>PU</th><th>Total</th><th></th></tr>
                </thead>
                <tbody>
                  {formData.items.map((it, idx) => (
                    <tr key={idx}>
                      <td>{it.name}</td>
                      <td>{it.quantity}</td>
                      <td>{it.unitPrice}</td>
                      <td>{(it.unitPrice * it.quantity).toFixed(2)}</td>
                      <td><button type="button" className="btn btn-danger btn-sm" onClick={() => removeItem(idx)}>Supprimer</button></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
            <div style={{ marginTop: 8, fontWeight: 700 }}>Total: {formData.amount.toFixed(2)} €</div>
          </div>
        </div>

        <div className="form-actions">
          <button type="button" className="btn btn-secondary" onClick={() => navigate('/invoices')}>
            Annuler
          </button>
          <button type="submit" className="btn btn-primary" disabled={loading}>
            {loading ? (
              <>
                <span className="loading-spinner"></span>
                Création...
              </>
            ) : (
              'Créer la facture'
            )}
          </button>
        </div>
      </form>
    </div>
  );
}

export default CreateInvoicePage;
