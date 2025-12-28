import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { backend_springboot_URL } from '../uri/uris.jsx';

function InvoicesPage() {
  const [invoices, setInvoices] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [selectedRole, setSelectedRole] = useState(null); // null = aucun filtre sélectionné
  const navigate = useNavigate();
  const currentRole = (localStorage.getItem('role') || '').toUpperCase();

  // Fonction pour récupérer les factures selon le rôle
  const fetchInvoicesByRole = async (role) => {
    try {
      setLoading(true);
      setError(null);
      setSelectedRole(role);
      
      const token = localStorage.getItem('token');
      const response = await backend_springboot_URL.get('/facture/all', {
        params: { role: role },
        headers: { Authorization: `Bearer ${token}` }
      });
      console.log(response.data,JSON.stringify(response.data));
      
      setInvoices(response.data || []);
    } catch (err) {
      setError(err.response?.data?.message || 'Erreur lors du chargement des factures');
      setInvoices([]);
    } finally {
      setLoading(false);
    }
  };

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
    return new Intl.NumberFormat('fr-FR', {
      style: 'currency',
      currency: 'EUR'
    }).format(price || 0);
  };

  // Style du badge selon l'état
  const getEtatBadge = (etat) => {
    const styles = {
      PAYEE: { backgroundColor: '#10b981', color: 'white' },
      ATTENTE: { backgroundColor: '#f59e0b', color: 'white' },
      ANNULEE: { backgroundColor: '#ef4444', color: 'white' }
    };
    
    const style = styles[etat] || { backgroundColor: '#6b7280', color: 'white' };
    
    return (
      <span style={{
        ...style,
        padding: '4px 12px',
        borderRadius: '9999px',
        fontSize: '12px',
        fontWeight: '600',
        textTransform: 'uppercase'
      }}>
        {etat}
      </span>
    );
  };

  // Styles des boutons
  const buttonBaseStyle = {
    padding: '14px 28px',
    fontSize: '15px',
    fontWeight: '600',
    borderRadius: '8px',
    cursor: 'pointer',
    transition: 'all 0.2s ease',
    border: '2px solid transparent',
    display: 'flex',
    alignItems: 'center',
    gap: '10px'
  };

  const getButtonStyle = (role) => {
    const isSelected = selectedRole === role;
    
    if (role === 'CLIENT') {
      return {
        ...buttonBaseStyle,
        backgroundColor: isSelected ? '#1a1a2e' : 'white',
        color: isSelected ? 'white' : '#1a1a2e',
        border: isSelected ? '2px solid #1a1a2e' : '2px solid #e5e7eb',
        boxShadow: isSelected ? '0 4px 12px rgba(26, 26, 46, 0.3)' : 'none'
      };
    } else {
      return {
        ...buttonBaseStyle,
        backgroundColor: isSelected ? '#2d3748' : 'white',
        color: isSelected ? 'white' : '#2d3748',
        border: isSelected ? '2px solid #2d3748' : '2px solid #e5e7eb',
        boxShadow: isSelected ? '0 4px 12px rgba(45, 55, 72, 0.3)' : 'none'
      };
    }
  };

  return (
    <div style={{
      padding: '32px',
      backgroundColor: '#f8fafc',
      minHeight: '100vh'
    }}>
      {/* Header */}
      <div style={{
        backgroundColor: 'white',
        borderRadius: '12px',
        padding: '24px 32px',
        marginBottom: '24px',
        boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center'
      }}>
        <div>
          <h1 style={{
            margin: 0,
            fontSize: '28px',
            fontWeight: '700',
            color: '#1a1a2e',
            marginBottom: '8px'
          }}>
            📋 Gestion des Factures
          </h1>
          <p style={{ margin: 0, color: '#6b7280', fontSize: '14px' }}>
            Sélectionnez le type de factures à afficher
          </p>
        </div>
        {/* Create invoice button (visible to COMPTABLE or ADMIN) */}
        {(currentRole === 'COMPTABLE' || currentRole === 'ADMIN') && (
          <button
            onClick={() => navigate('/create-invoice')}
            style={{
              backgroundColor: '#059669',
              color: 'white',
              border: 'none',
              padding: '10px 16px',
              borderRadius: 8,
              fontWeight: 700,
              cursor: 'pointer'
            }}
          >
            ➕ Créer facture
          </button>
        )}
      </div>

      {/* Boutons de filtre */}
      <div style={{
        display: 'flex',
        gap: '16px',
        marginBottom: '24px',
        flexWrap: 'wrap'
      }}>
        <button
          onClick={() => fetchInvoicesByRole('CLIENT')}
          style={getButtonStyle('CLIENT')}
          disabled={loading}
        >
          <span style={{ fontSize: '20px' }}>👤</span>
          Factures Clients
          {selectedRole === 'CLIENT' && (
            <span style={{
              backgroundColor: 'rgba(255,255,255,0.2)',
              padding: '2px 8px',
              borderRadius: '12px',
              fontSize: '12px'
            }}>
              {invoices.length}
            </span>
          )}
        </button>

        <button
          onClick={() => fetchInvoicesByRole('COMPTABLE')}
          style={getButtonStyle('COMPTABLE')}
          disabled={loading}
        >
          <span style={{ fontSize: '20px' }}>📊</span>
          Factures Comptables
          {selectedRole === 'COMPTABLE' && (
            <span style={{
              backgroundColor: 'rgba(255,255,255,0.2)',
              padding: '2px 8px',
              borderRadius: '12px',
              fontSize: '12px'
            }}>
              {invoices.length}
            </span>
          )}
        </button>
      </div>

      {/* Contenu principal */}
      <div style={{
        backgroundColor: 'white',
        borderRadius: '12px',
        boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
        overflow: 'hidden'
      }}>
        {/* Message initial si aucun filtre sélectionné */}
        {!selectedRole && !loading && (
          <div style={{
            padding: '60px',
            textAlign: 'center',
            color: '#6b7280'
          }}>
            <div style={{ fontSize: '48px', marginBottom: '16px' }}>📂</div>
            <h3 style={{ margin: 0, marginBottom: '8px', color: '#374151' }}>
              Sélectionnez un type de facture
            </h3>
            <p style={{ margin: 0 }}>
              Cliquez sur "Factures Clients" ou "Factures Comptables" pour afficher les données
            </p>
          </div>
        )}

        {/* Loading */}
        {loading && (
          <div style={{
            padding: '60px',
            textAlign: 'center',
            color: '#6b7280'
          }}>
            <div style={{
              width: '40px',
              height: '40px',
              border: '4px solid #e5e7eb',
              borderTopColor: '#1a1a2e',
              borderRadius: '50%',
              animation: 'spin 1s linear infinite',
              margin: '0 auto 16px'
            }} />
            <p>Chargement des factures...</p>
            <style>{`
              @keyframes spin {
                to { transform: rotate(360deg); }
              }
            `}</style>
          </div>
        )}

        {/* Erreur */}
        {error && (
          <div style={{
            padding: '20px',
            margin: '20px',
            backgroundColor: '#fef2f2',
            borderRadius: '8px',
            border: '1px solid #fecaca',
            color: '#dc2626'
          }}>
            <strong>⚠️ Erreur:</strong> {error}
          </div>
        )}

        {/* Aucune facture */}
        {!loading && selectedRole && invoices.length === 0 && !error && (
          <div style={{
            padding: '60px',
            textAlign: 'center',
            color: '#6b7280'
          }}>
            <div style={{ fontSize: '48px', marginBottom: '16px' }}>📭</div>
            <h3 style={{ margin: 0, marginBottom: '8px', color: '#374151' }}>
              Aucune facture trouvée
            </h3>
            <p style={{ margin: 0 }}>
              Il n'y a pas de factures {selectedRole === 'CLIENT' ? 'clients' : 'comptables'} pour le moment
            </p>
          </div>
        )}

        {/* Tableau des factures */}
        {!loading && invoices.length > 0 && (
          <div style={{ overflowX: 'auto' }}>
            <table style={{
              width: '100%',
              borderCollapse: 'collapse',
              fontSize: '14px'
            }}>
              <thead>
                <tr style={{ backgroundColor: '#1a1a2e' }}>
                  <th style={thStyle}>N° Facture</th>
                  <th style={thStyle}>Code</th>
                  <th style={thStyle}>Type</th>
                  <th style={thStyle}>Montant</th>
                  <th style={thStyle}>Date</th>
                  <th style={thStyle}>État</th>
                </tr>
              </thead>
              <tbody>
                {invoices.map((invoice, index) => (
                  <tr 
                    key={invoice.idFacture}
                    style={{
                      backgroundColor: index % 2 === 0 ? '#ffffff' : '#f9fafb',
                      transition: 'background-color 0.2s'
                    }}
                    onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#f0f9ff'}
                    onMouseLeave={(e) => e.currentTarget.style.backgroundColor = index % 2 === 0 ? '#ffffff' : '#f9fafb'}
                  >
                    <td style={tdStyle}>
                      <span style={{ fontWeight: '600', color: '#1a1a2e' }}>
                        FAC-{invoice.idFacture}
                      </span>
                    </td>
                    <td style={tdStyle}>
                      <code style={{
                        backgroundColor: '#f3f4f6',
                        padding: '4px 8px',
                        borderRadius: '4px',
                        fontSize: '13px'
                      }}>
                        {invoice.code}
                      </code>
                    </td>
                    <td style={tdStyle}>{invoice.typeFacture}</td>
                    <td style={{...tdStyle, fontWeight: '600', color: '#059669'}}>
                      {formatPrice(invoice.prixFacture)}
                    </td>
                    <td style={tdStyle}>{formatDate(invoice.createdAt)}</td>
                    <td style={tdStyle}>{getEtatBadge(invoice.etat)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Footer avec total */}
        {!loading && invoices.length > 0 && (
          <div style={{
            padding: '16px 24px',
            backgroundColor: '#f9fafb',
            borderTop: '1px solid #e5e7eb',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center'
          }}>
            <span style={{ color: '#6b7280' }}>
              {invoices.length} facture(s) {selectedRole === 'CLIENT' ? 'client(s)' : 'comptable(s)'}
            </span>
            <span style={{ fontWeight: '700', color: '#1a1a2e', fontSize: '16px' }}>
              Total: {formatPrice(invoices.reduce((sum, inv) => sum + (inv.prixFacture || 0), 0))}
            </span>
          </div>
        )}
      </div>
    </div>
  );
}

// Styles pour les cellules du tableau
const thStyle = {
  padding: '14px 16px',
  textAlign: 'left',
  fontWeight: '600',
  color: 'white',
  fontSize: '13px',
  textTransform: 'uppercase',
  letterSpacing: '0.5px'
};

const tdStyle = {
  padding: '14px 16px',
  borderBottom: '1px solid #e5e7eb'
};

export default InvoicesPage;
