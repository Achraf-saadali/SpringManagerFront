import React, { useEffect, useState } from 'react';
import { Download, DollarSign, Loader, Eye } from 'lucide-react';
import { backend_springboot_URL } from '../uri/uris.jsx';

function InvoiceTable({ role }) {
  const [invoices, setInvoices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [actionLoading, setActionLoading] = useState({});
  const code = localStorage.getItem("code");

  useEffect(() => {
    const fetchMyInvoices = async () => {
      try {
        setLoading(true);
        const token = localStorage.getItem('token');
        const response = await backend_springboot_URL.get(`/facture/my-invoice`, {
          headers: { Authorization: `Bearer ${token}` },
          params: { code: code, role: role }
        });
        setInvoices(response.data || []);
      } catch (err) {
        setError(err.response?.data?.message || 'Erreur lors du chargement des factures');
      } finally {
        setLoading(false);
      }
    };
    fetchMyInvoices();
  }, []);

  const formatDate = (dateString) => {
    if (!dateString) return '-';
    const date = new Date(dateString);
    return date.toLocaleDateString('fr-FR', { day: '2-digit', month: '2-digit', year: 'numeric' });
  };

  const formatPrice = (price) => {
    if (price === null || price === undefined) return '-';
    return new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'EUR' }).format(price);
  };

  const getEtatColor = (etat) => {
    const colors = {
      PAYEE: { bg: '#ecfdf5', text: '#065f46', border: '#6ee7b7' },
      ATTENTE: { bg: '#fffbeb', text: '#92400e', border: '#fcd34d' },
      ANNULEE: { bg: '#fef2f2', text: '#7f1d1d', border: '#fca5a5' },
    };
    return colors[etat] || { bg: '#f3f4f6', text: '#374151', border: '#d1d5db' };
  };

  const handlePay = async (invoiceId) => {
    setActionLoading(prev => ({ ...prev, [`pay-${invoiceId}`]: true }));
    try {
      const token = localStorage.getItem('token');
      const response = await backend_springboot_URL.post(
        `/facture/${invoiceId}/paiement`,
        {},
        { headers: { Authorization: `Bearer ${token}` } }
      );
      
      if (response.data?.urlPaiement) {
        window.location.href = response.data.urlPaiement;
      } else {
        alert('Erreur: URL de paiement non reçue');
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Erreur lors de l\'initiation du paiement');
    } finally {
      setActionLoading(prev => ({ ...prev, [`pay-${invoiceId}`]: false }));
    }
  };

  const handleGeneratePDF = async (invoiceId) => {
    setActionLoading(prev => ({ ...prev, [`pdf-${invoiceId}`]: true }));
    try {
      const token = localStorage.getItem('token');
      const response = await backend_springboot_URL.get(
        `/facture/${invoiceId}/pdf`,
        {
          headers: { Authorization: `Bearer ${token}` },
          responseType: 'blob'
        }
      );
      
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `Facture-${invoiceId}.pdf`);
      document.body.appendChild(link);
      link.click();
      link.parentNode.removeChild(link);
      window.URL.revokeObjectURL(url);
    } catch (err) {
      alert(err.response?.data?.message || 'Erreur lors de la génération du PDF');
    } finally {
      setActionLoading(prev => ({ ...prev, [`pdf-${invoiceId}`]: false }));
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-16 px-4">
        <div className="text-center">
          <Loader className="w-8 h-8 animate-spin text-blue-600 mx-auto mb-3" />
          <p className="text-gray-600 font-medium">Chargement des factures...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="mx-4 p-4 bg-red-50 border border-red-200 rounded-lg">
        <p className="text-red-800 font-medium">⚠️ {error}</p>
      </div>
    );
  }

  if (invoices.length === 0) {
    return (
      <div className="flex items-center justify-center py-16 px-4">
        <div className="text-center">
          <div className="text-gray-400 text-4xl mb-3">📄</div>
          <h3 className="text-lg font-semibold text-gray-700 mb-1">Aucune facture</h3>
          <p className="text-gray-500">Vous n'avez pas encore de facture à afficher.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="card" style={{ padding: 24 }}>
      

      {invoices.length > 0 && (
        <table className="table" style={{ width: '100%', marginTop: 12 }}>
          <thead>
            <tr style={{ backgroundColor: '#000' }}>
              <th style={{ color: '#fff', padding: '12px 16px', textAlign: 'left' }}>ID Facture</th>
              <th style={{ color: '#fff', padding: '12px 16px', textAlign: 'left' }}>Code</th>
              <th style={{ color: '#fff', padding: '12px 16px', textAlign: 'left' }}>Type</th>
              <th style={{ color: '#fff', padding: '12px 16px', textAlign: 'right' }}>Prix</th>
              <th style={{ color: '#fff', padding: '12px 16px', textAlign: 'left' }}>Date Création</th>
              <th style={{ color: '#fff', padding: '12px 16px', textAlign: 'center' }}>État</th>
              <th style={{ color: '#fff', padding: '12px 16px', textAlign: 'center' }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {invoices.map((facture) => (
              <tr key={facture.idFacture} style={{ verticalAlign: 'middle' }}>
                <td style={{ padding: '12px 16px', verticalAlign: 'middle' }}>FAC-{facture.idFacture}</td>
                <td style={{ padding: '12px 16px', verticalAlign: 'middle' }}>{facture.code}</td>
                <td style={{ padding: '12px 16px', verticalAlign: 'middle' }}>{facture.typeFacture}</td>
                <td style={{ padding: '12px 16px', verticalAlign: 'middle', textAlign: 'right' }}>{formatPrice(facture.prixFacture)}</td>
                <td style={{ padding: '12px 16px', verticalAlign: 'middle' }}>{formatDate(facture.createdAt)}</td>
                <td style={{ padding: '12px 16px', verticalAlign: 'middle', textAlign: 'center' }}>
                  <span style={{ padding: '6px 10px', borderRadius: 6, backgroundColor: getEtatColor(facture.etat).bg, color: getEtatColor(facture.etat).text, border: `1px solid ${getEtatColor(facture.etat).border}`, display: 'inline-block', minWidth: 80, textAlign: 'center' }}>
                    {facture.etat}
                  </span>
                </td>
                <td style={{ padding: '12px 16px', verticalAlign: 'middle', textAlign: 'center' }}>
                  <div style={{ display: 'flex', gap: 8, justifyContent: 'center', alignItems: 'center' }}>
                    <button
                      onClick={() => handlePay(facture.idFacture)}
                      disabled={facture.etat === 'PAYEE' || facture.etat === 'ANNULEE' || actionLoading[`pay-${facture.idFacture}`]}
                      title={facture.etat === 'PAYEE' ? 'Facture déjà payée' : facture.etat === 'ANNULEE' ? 'Facture annulée' : 'Payer cette facture'}
                      style={{
                        padding: '8px 12px',
                        backgroundColor: facture.etat === 'PAYEE' || facture.etat === 'ANNULEE' ? '#f3f4f6' : '#047857',
                        color: facture.etat === 'PAYEE' || facture.etat === 'ANNULEE' ? '#9ca3af' : '#ffffff',
                        border: 'none',
                        borderRadius: 6,
                        cursor: facture.etat === 'PAYEE' || facture.etat === 'ANNULEE' ? 'not-allowed' : 'pointer',
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: 8,
                        fontWeight: 700
                      }}
                    >
                      {actionLoading[`pay-${facture.idFacture}`] ? '...' : (
                        <>
                          <DollarSign size={14} />
                          <span>Payer</span>
                        </>
                      )}
                    </button>
                    <button
                      onClick={() => handleGeneratePDF(facture.idFacture)}
                      disabled={actionLoading[`pdf-${facture.idFacture}`]}
                      style={{
                        padding: '8px 12px',
                        backgroundColor: '#0b5394',
                        color: '#fff',
                        border: 'none',
                        borderRadius: 6,
                        cursor: actionLoading[`pdf-${facture.idFacture}`] ? 'not-allowed' : 'pointer',
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: 8,
                        fontWeight: 700
                      }}
                    >
                      {actionLoading[`pdf-${facture.idFacture}`] ? '...' : (
                        <>
                          <Download size={14} />
                          <span>PDF</span>
                        </>
                      )}
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}

export default InvoiceTable;