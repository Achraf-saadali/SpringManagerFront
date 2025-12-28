import React, { useEffect, useState } from 'react';
import { backend_springboot_URL } from '../uri/uris.jsx';
import './ProductsPage.css';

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

  const handleAddProduct = () => {
    // TODO: replace with real navigation / modal
    alert('Ajouter un produit — implémentez la navigation vers le formulaire.');
  };

  const handleEdit = (product) => {
    // TODO: replace with edit flow
    alert(`Modifier: ${product.name}`);
  };

  const handleDelete = (product) => {
    // TODO: replace with delete call + confirmation
    if (window.confirm(`Supprimer ${product.name} ?`)) {
      console.log('Delete', product.idProduit);
      alert('Suppression à implémenter.');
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

      <div className="search-row" style={{ marginBottom: 24 }}>
        <input
          type="text"
          className="input search-input"
          placeholder="Rechercher un produit..."
          value={searchQuery}
          onChange={(e) => handleSearch(e.target.value)}
        />
        <button className="btn btn-primary add-product-btn" onClick={handleAddProduct}>
          + Ajouter un produit
        </button>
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
        <div className="products-grid">
          {filteredProducts.map((product) => (
            <div className="product-card" key={product.idProduit}>
              <div className="product-image-wrap">
                <img
                  className="product-image"
                  src={product.image || product.imageUrl || 'https://via.placeholder.com/240x160?text=Produit'}
                  alt={product.name}
                />
              </div>
              <div className="product-body">
                <div className="product-title">{product.name}</div>
                <div className="product-desc">{product.description || '—'}</div>
                <div className="product-meta">
                  <div className="product-price">{product.prixUnitaire ? `${product.prixUnitaire.toFixed(2)} DH` : '—'}</div>
                  <div className="product-stock">{product.quantiteStock} unités</div>
                </div>
                <div className="product-badge">{getStockBadge(product.quantiteStock)}</div>
              </div>
              <div className="product-actions">
                <button className="btn btn-small btn-edit" onClick={() => handleEdit(product)}>Modifier</button>
                <button className="btn btn-small btn-danger" onClick={() => handleDelete(product)}>Supprimer</button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default ProductsPage;
