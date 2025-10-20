import { useState, useEffect } from 'react';
import apiService from '../services/api';
import '../index.css';

export default function Statuses() {
  const [statuses, setStatuses] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [editingStatus, setEditingStatus] = useState(null);
  const [formData, setFormData] = useState({ name: '', description: '', color: '#6c757d' });
  const [deleteStatus, setDeleteStatus] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    loadStatuses();
  }, []);

  const loadStatuses = async () => {
    setLoading(true);
    try {
      const res = await apiService.getStatuses();
      setStatuses(res.statuses || []);
    } catch (e) {
      console.error('Failed to load statuses', e);
    } finally {
      setLoading(false);
    }
  };

  const openModal = (status = null) => {
    if (status) {
      setEditingStatus(status);
      setFormData({
        name: status.name,
        description: status.description || '',
        color: status.color
      });
    } else {
      setEditingStatus(null);
      setFormData({ name: '', description: '', color: '#6c757d' });
    }
    setShowModal(true);
  };

  const closeModal = () => {
    setShowModal(false);
    setEditingStatus(null);
    setFormData({ name: '', description: '', color: '#6c757d' });
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.name) {
      setError('Name is required');
      return;
    }
    try {
      if (editingStatus) {
        await apiService.updateStatus(editingStatus.id, formData);
      } else {
        await apiService.createStatus(formData);
      }
      closeModal();
      loadStatuses();
    } catch (e) {
      setError(e.message || 'Failed to save status');
    }
  };

  const handleDelete = async () => {
    if (!deleteStatus) return;
    try {
      await apiService.deleteStatus(deleteStatus.id);
      setDeleteStatus(null);
      loadStatuses();
    } catch (e) {
      console.error(e);
    }
  };

  return (
    <div className="statuses-page">
      <div className="header">
        <h2>Ticket Statuses</h2>
        <button onClick={() => openModal()}>Add Status</button>
      </div>

      {loading ? (
        <p>Loading statuses...</p>
      ) : statuses.length === 0 ? (
        <p>No statuses yet.</p>
      ) : (
        <table className="statuses-table">
          <thead>
            <tr>
              <th>ID</th>
              <th>Name</th>
              <th>Description</th>
              <th>Color</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {statuses.map(s => (
              <tr key={s.id}>
                <td>{s.id}</td>
                <td>{s.name}</td>
                <td>{s.description || '-'}</td>
                <td>
                  <span
                    style={{
                      display: 'inline-block',
                      width: '20px',
                      height: '20px',
                      backgroundColor: s.color,
                      borderRadius: '4px',
                      border: '1px solid #ddd',
                      verticalAlign: 'middle',
                      marginRight: '6px'
                    }}
                  ></span>
                  {s.color}
                </td>
                <td>
                  <button onClick={() => openModal(s)}>Edit</button>
                  <button onClick={() => setDeleteStatus(s)}>Delete</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}

      {showModal && (
        <div className="modal">
          <div className="modal-content">
            <h3>{editingStatus ? 'Edit Status' : 'Add Status'}</h3>
            {error && <p className="error">{error}</p>}
            <form onSubmit={handleSubmit}>
              <input
                type="text"
                placeholder="Name"
                value={formData.name}
                onChange={e => setFormData({ ...formData, name: e.target.value })}
                required
              />
              <textarea
                placeholder="Description"
                value={formData.description}
                onChange={e => setFormData({ ...formData, description: e.target.value })}
              />
              <input
                type="color"
                value={formData.color}
                onChange={e => setFormData({ ...formData, color: e.target.value })}
              />
              <div className="modal-actions">
                <button type="button" onClick={closeModal}>Cancel</button>
                <button type="submit">{editingStatus ? 'Update' : 'Create'}</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {deleteStatus && (
        <div className="modal">
          <div className="modal-content">
            <h3>Delete Status</h3>
            <p>Are you sure you want to delete "{deleteStatus.name}"?</p>
            <div className="modal-actions">
              <button onClick={() => setDeleteStatus(null)}>Cancel</button>
              <button onClick={handleDelete}>Delete</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
