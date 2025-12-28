import React, { useState } from 'react';
import { backend_springboot_URL } from './uri/uris.jsx';

export function DeleteInterface({ code, roleToDelete, onDeleted }) {
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState('');

    const handleDelete = async () => {
        if (!code || !roleToDelete) return;
        const confirm = window.confirm('Confirmer la suppression de ce compte ?');
        if (!confirm) return;
        setLoading(true);
        setMessage('');
        try {
            const token = localStorage.getItem('token');
            const payload = { code, role: roleToDelete };
            const res = await backend_springboot_URL.post('/admin/delete-role', payload, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setMessage(res.data?.message || 'Supprimé avec succès');
            if (onDeleted) onDeleted();
        } catch (err) {
            setMessage(err.response?.data?.message || 'Erreur lors de la suppression');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="form-group">
            <label className="form-label">Actions</label>
            <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                <button className="btn btn-secondary btn-sm" onClick={handleDelete} disabled={loading}>
                    {loading ? 'Suppression...' : 'Supprimer le compte'}
                </button>
                {message && <div className="small muted">{message}</div>}
            </div>
        </div>
    );
}