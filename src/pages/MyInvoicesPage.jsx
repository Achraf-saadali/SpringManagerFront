import React, { useEffect, useState } from 'react';
import { backend_springboot_URL } from '../uri/uris.jsx';

function MyInvoicesPage({ role }) {
  const [invoices, setInvoices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  

  useEffect(() => {
    const fetchMyInvoices = async () => {
      try {
        setLoading(true);
        const token = localStorage.getItem('token');
        
        // Envoyer le rôle comme requestParam
        const response = await backend_springboot_URL.get(`/factures/my-invoice`, {
          headers: { Authorization: `Bearer ${token}` },
          params: { role: role.toUpperCase() } // CLIENT ou COMPTABLE
        });
        
        setInvoices(response.data || []);
      } catch (err) {
        setError(err.response?.data?.message || 'Erreur lors du chargement des factures');
      } finally {
        setLoading(false);
      }
    };

    fetchMyInvoices();
  }, [role]);

  // Formater la date
  const formatDate = (dateString) => {
    if (!dateString) return '-';
    const date = new Date(dateString);
    return date.toLocaleDateString('fr-FR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric'
    });
  };

  // Formater le prix
  const formatPrice = (price) => {
    if (price === null || price === undefined) return '-';
    return new Intl.NumberFormat('fr-FR', {
      style: 'currency',
      currency: 'EUR'
    }).format(price);
  };

  // Style pour l'état
  const getEtatStyle = (etat) => {
    switch (etat) {
      case 'PAYEE':
        return { backgroundColor: '#d4edda', color: '#155724', padding: '4px 8px', borderRadius: '4px' };
      case 'ATTENTE':
        return { backgroundColor: '#fff3cd', color: '#856404', padding: '4px 8px', borderRadius: '4px' };
      case 'ANNULEE':
        return { backgroundColor: '#f8d7da', color: '#721c24', padding: '4px 8px', borderRadius: '4px' };
      default:
        return { backgroundColor: '#e2e3e5', color: '#383d41', padding: '4px 8px', borderRadius: '4px' };
    }
  };
  // derive totals for header
  const totalAmount = invoices.reduce((s, f) => s + (f.prixFacture || 0), 0);

  return (
    <div style={{ padding: 24 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 18 }}>
        <div>
           <p style={{ margin: 0, color: '#6b7280' }}>{role} — Aperçu de vos factures récentes</p>
        </div>
        <div style={{ display: 'flex', gap: 16, alignItems: 'baseline' }}>
          <div style={{ textAlign: 'right' }}>
            <div style={{ fontSize: 12, color: '#6b7280' }}>Factures</div>
            <div style={{ fontWeight: 700, fontSize: 16 }}>{invoices.length}</div>
          </div>
          <div style={{ textAlign: 'right' }}>
            <div style={{ fontSize: 12, color: '#6b7280' }}>Total</div>
            <div style={{ fontWeight: 700, fontSize: 16 }}>{formatPrice(totalAmount)}</div>
          </div>
        </div>
      </div>

      {loading && <div style={{ padding: 24, color: '#6b7280' }}>Chargement des factures...</div>}
      {error && <div style={{ padding: 16, background: '#fef2f2', color: '#991b1b', borderRadius: 8 }}>{error}</div>}

      {!loading && invoices.length === 0 && !error && (
        <div style={{ padding: 32, textAlign: 'center', color: '#6b7280' }}>
          <div style={{ fontSize: 36, marginBottom: 8 }}>📭</div>
          <div style={{ fontWeight: 600, marginBottom: 6 }}>Aucune facture trouvée</div>
          <div>Commencez par créer une facture ou vérifiez vos filtres.</div>
        </div>
      )}

      {!loading && invoices.length > 0 && (
        <div style={{ background: 'white', borderRadius: 8, boxShadow: '0 1px 3px rgba(0,0,0,0.06)' }}>
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: 720 }}>
              <thead>
                <tr style={{ textAlign: 'left', borderBottom: '1px solid #e6e6e6', background: '#fafafa' }}>
                  <th style={{ padding: '12px 16px', fontSize: 12, color: '#6b7280' }}>N° Facture</th>
                  <th style={{ padding: '12px 16px', fontSize: 12, color: '#6b7280' }}>Code</th>
                  <th style={{ padding: '12px 16px', fontSize: 12, color: '#6b7280' }}>Type</th>
                  <th style={{ padding: '12px 16px', fontSize: 12, color: '#6b7280', textAlign: 'right' }}>Montant</th>
                  <th style={{ padding: '12px 16px', fontSize: 12, color: '#6b7280' }}>Date</th>
                  <th style={{ padding: '12px 16px', fontSize: 12, color: '#6b7280' }}>État</th>
                </tr>
              </thead>
              <tbody>
                {invoices.map(facture => (
                  <tr key={facture.idFacture} style={{ borderBottom: '1px solid #f3f4f6' }}>
                    <td style={{ padding: '12px 16px', verticalAlign: 'middle' }}><strong>FAC-{facture.idFacture}</strong></td>
                    <td style={{ padding: '12px 16px', verticalAlign: 'middle', color: '#374151' }}>{facture.code}</td>
                    <td style={{ padding: '12px 16px', verticalAlign: 'middle', color: '#374151' }}>{facture.typeFacture}</td>
                    <td style={{ padding: '12px 16px', verticalAlign: 'middle', textAlign: 'right', color: '#059669', fontWeight: 700 }}>{formatPrice(facture.prixFacture)}</td>
                    <td style={{ padding: '12px 16px', verticalAlign: 'middle', color: '#6b7280' }}>{formatDate(facture.createdAt)}</td>
                    <td style={{ padding: '12px 16px', verticalAlign: 'middle' }}>
                      <span style={{ ...getEtatStyle(facture.etat), display: 'inline-block' }}>{facture.etat}</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}

export default MyInvoicesPage;
