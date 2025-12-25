import React, { useEffect, useState } from 'react';
import { backend_springboot_URL } from '../uri/uris.jsx';

function InvoicesPage() {
  const [invoices, setInvoices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchInvoices = async () => {
      try {
        setLoading(true);
        const token = localStorage.getItem('token');
        const response = await backend_springboot_URL.get('/invoices', {
          headers: { Authorization: `Bearer ${token}` }
        });
        setInvoices(response.data || []);
      } catch (err) {
        setError(err.response?.data?.message || 'Erreur lors du chargement des factures');
      } finally {
        setLoading(false);
      }
    };
    fetchInvoices();
  }, []);

  const getStatusBadge = (status) => {
    switch (status) {
      case 'paid':
        return <span className="badge badge-success">Payée</span>;
      case 'pending':
        return <span className="badge badge-warning">En attente</span>;
      default:
        return <span className="badge badge-error">Impayée</span>;
    }
  };

  if (loading) {
    return (
      <div className="card">
        <div className="loading-text">
          <span className="loading-spinner"></span>
          Chargement des factures...
        </div>
      </div>
    );
  }

  return (
    <div className="card" style={{ padding: 24 }}>
      <div className="page-header">
        <h1 className="page-title">Factures</h1>
        <p className="page-subtitle">{invoices.length} facture(s)</p>
      </div>

      {error && (
        <div className="status-message status-error">{error}</div>
      )}

      {!error && invoices.length === 0 && (
        <div className="empty-state">
          <div className="empty-state-icon">📄</div>
          <h3 className="empty-state-title">Aucune facture</h3>
          <p className="empty-state-text">Il n'y a pas encore de factures.</p>
        </div>
      )}

      {invoices.length > 0 && (
        <div className="table-container">
          <table className="table">
            <thead>
              <tr>
                <th>N°</th>
                <th>Client</th>
                <th>Montant</th>
                <th>Date</th>
                <th>Statut</th>
              </tr>
            </thead>
            <tbody>
              {invoices.map((invoice) => (
                <tr key={invoice.id}>
                  <td><span className="mono">{invoice.number}</span></td>
                  <td>{invoice.clientName}</td>
                  <td style={{ fontWeight: 600 }}>{invoice.amount} €</td>
                  <td>{invoice.date}</td>
                  <td>{getStatusBadge(invoice.status)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

export default InvoicesPage;
