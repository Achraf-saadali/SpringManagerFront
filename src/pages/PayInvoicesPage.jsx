import React, { useEffect, useState } from 'react';
import { backend_springboot_URL } from '../uri/uris.jsx';

function PayInvoicesPage({ role }) {
  const [invoices, setInvoices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selected, setSelected] = useState([]);
  const userRoles = role.toLowerCase();

  useEffect(() => {
    const fetchUnpaidInvoices = async () => {
      try {
        setLoading(true);
        const token = localStorage.getItem('token');
        const response = await backend_springboot_URL.get(`/${userRoles}/invoices/unpaid`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        setInvoices(response.data || []);
      } catch (err) {
        setError(err.response?.data?.message || 'Erreur lors du chargement des factures');
      } finally {
        setLoading(false);
      }
    };
    fetchUnpaidInvoices();
  }, [userRoles]);

  const handleToggle = (id) => {
    setSelected((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const handlePayment = async () => {
    try {
      const token = localStorage.getItem('token');
      await backend_springboot_URL.post(
        '/invoices/pay',
        { invoiceIds: selected },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      alert('Paiement effectué avec succès');
      setSelected([]);
    } catch (err) {
      setError(err.response?.data?.message || 'Erreur lors du paiement');
    }
  };

  return (
    <div className="card" style={{ padding: 24 }}>
      <h1>Payer les Factures</h1>
      {loading && <p style={{ color: '#6b6b6b' }}>Chargement...</p>}
      {error && <div className="error-box"><p>{error}</p></div>}
      {!loading && invoices.length === 0 && (
        <p style={{ color: '#6b6b6b' }}>Aucune facture impayée.</p>
      )}
      {invoices.length > 0 && (
        <>
          <table className="table">
            <thead>
              <tr>
                <th></th>
                <th>Numéro</th>
                <th>Montant</th>
                <th>Date</th>
              </tr>
            </thead>
            <tbody>
              {invoices.map((invoice) => (
                <tr key={invoice.id}>
                  <td>
                    <input
                      type="checkbox"
                      checked={selected.includes(invoice.id)}
                      onChange={() => handleToggle(invoice.id)}
                      className="checkbox-input"
                    />
                  </td>
                  <td>{invoice.number}</td>
                  <td>{invoice.amount}</td>
                  <td>{invoice.date}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <button
            onClick={handlePayment}
            className="btn btn-primary"
            disabled={selected.length === 0}
            style={{ marginTop: 16 }}
          >
            Payer ({selected.length} sélectionnées)
          </button>
        </>
      )}
    </div>
  );
}

export default PayInvoicesPage;
