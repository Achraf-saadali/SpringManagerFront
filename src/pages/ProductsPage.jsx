import React, { useEffect, useState } from 'react';
import { backend_springboot_URL } from '../uri/uris.jsx';

function ProductsPage() {
  const [products, setProducts] = useState([]);
  const [filteredProducts, setFilteredProducts] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        setLoading(true);
        const token = localStorage.getItem('token');
        const response = await backend_springboot_URL.get('/produits/all', {
          headers: { Authorization: `Bearer ${token}` }
        });
        setProducts(response.data || []);
        setFilteredProducts(response.data || []);
      } catch (err) {
        setError(err.response?.data?.message || 'Erreur lors du chargement des produits');
      } finally {
        setLoading(false);
      }
    };
    fetchProducts();
  }, []);

  const handleSearch = async (query) => {
    setSearchQuery(query);
    const token = localStorage.getItem("token");

    try {
      const response = await backend_springboot_URL.post(
        "/produits/some",
        null,
        {
          params: { query, page: 0, size: 10, sortBy: "name", direction: "asc" },
          headers: { Authorization: `Bearer ${token}` },
        }
      );
      setProducts(response.data.content || []);
      setFilteredProducts(response.data.content || []);
    } catch (err) {
      console.error('Search error:', err);
    }
  };

  const getStockBadge = (stock) => {
    if (stock === 0) return <span className="badge badge-error">Rupture</span>;
    if (stock <= 5) return <span className="badge badge-warning">Stock faible</span>;
    return <span className="badge badge-success">En stock</span>;
  };

  if (loading) {
    return (
      <div className="card">
        <div className="loading-text">
          <span className="loading-spinner"></span>
          Chargement des produits...
        </div>
      </div>
    );
  }

  return (
    <div className="card" style={{ padding: 24 }}>
      <div className="page-header">
        <h1 className="page-title">Produits</h1>
        <p className="page-subtitle">{filteredProducts.length} produit(s)</p>
      </div>

      <div style={{ marginBottom: 24 }}>
        <input
          type="text"
          className="input"
          placeholder="Rechercher un produit..."
          value={searchQuery}
          onChange={(e) => handleSearch(e.target.value)}
          style={{ maxWidth: 300 }}
        />
      </div>

      {error && (
        <div className="status-message status-error">{error}</div>
      )}

      {!error && filteredProducts.length === 0 && (
        <div className="empty-state">
          <div className="empty-state-icon">📦</div>
          <h3 className="empty-state-title">
            {searchQuery ? 'Aucun résultat' : 'Aucun produit'}
          </h3>
          <p className="empty-state-text">
            {searchQuery ? `Aucun produit pour "${searchQuery}"` : 'Le catalogue est vide.'}
          </p>
          {searchQuery && (
            <button className="btn btn-secondary" onClick={() => handleSearch('')}>
              Réinitialiser
            </button>
          )}
        </div>
      )}

      {filteredProducts.length > 0 && (
        <div className="table-container">
          <table className="table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Nom</th>
                <th>Description</th>
                <th>Prix</th>
                <th>Stock</th>
                <th>Statut</th>
              </tr>
            </thead>
            <tbody>
              {filteredProducts.map((product) => (
                <tr key={product.idProduit}>
                  <td><span className="mono">{product.idProduit}</span></td>
                  <td style={{ fontWeight: 500 }}>{product.name}</td>
                  <td style={{ color: '#666', maxWidth: 200, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {product.description || '—'}
                  </td>
                  <td style={{ fontWeight: 600 }}>
                    {product.prixUnitaire ? `${product.prixUnitaire.toFixed(2)} DH` : '—'}
                  </td>
                  <td>{product.quantiteStock} unités</td>
                  <td>{getStockBadge(product.quantiteStock)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

export default ProductsPage;
