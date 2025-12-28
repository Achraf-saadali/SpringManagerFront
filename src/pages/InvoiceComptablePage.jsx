import React from 'react';
import InvoiceTable from './InvoiceTable.jsx';

function InvoiceComptablePage() {
  return (
    <div className="p-6 bg-gray-50 min-h-screen">
      <h1 className="text-3xl font-bold mb-6 text-gray-800">Mes Factures (COMPTABLE)</h1>
      <div className="bg-white rounded-lg shadow">
        <InvoiceTable role="COMPTABLE" />
      </div>
    </div>
  );
}

export default InvoiceComptablePage;