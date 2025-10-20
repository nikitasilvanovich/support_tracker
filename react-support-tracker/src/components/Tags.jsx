import { useState, useEffect } from 'react';
import apiService from '../services/api';

export default function Tags() {
  const [tags, setTags] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [editingTag, setEditingTag] = useState(null);
  const [formData, setFormData] = useState({ name: '', color: '#007bff' });
  const [deleteTag, setDeleteTag] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    loadTags();
  }, []);

  const loadTags = async () => {
    setLoading(true);
    try {
      const res = await apiService.getTags();
      setTags(res.tags || []);
    } catch (e) {
      console.error('Failed to load tags', e);
    } finally {
      setLoading(false);
    }
  };

  const openModal = (tag = null) => {
    if (tag) {
      setEditingTag(tag);
      setFormData({ name: tag.name, color: tag.color });
    } else {
      setEditingTag(null);
      setFormData({ name: '', color: '#007bff' });
    }
    setShowModal(true);
  };

  const closeModal = () => {
    setShowModal(false);
    setEditingTag(null);
    setFormData({ name: '', color: '#007bff' });
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.name) {
      setError('Name is required');
      return;
    }
    try {
      if (editingTag) {
        await apiService.updateTag(editingTag.id, formData);
      } else {
        await apiService.createTag(formData);
      }
      closeModal();
      loadTags();
    } catch (e) {
      setError(e.message || 'Failed to save tag');
    }
  };

  const handleDelete = async () => {
    if (!deleteTag) return;
    try {
      await apiService.deleteTag(deleteTag.id);
      setDeleteTag(null);
      loadTags();
    } catch (e) {
      console.error(e);
    }
  };

  return (
    <div className="tags-page">
      <div className="header">
        <h2>Tags</h2>
        <button onClick={() => openModal()}>Add Tag</button>
      </div>

      {loading ? (
        <p>Loading tags...</p>
      ) : tags.length === 0 ? (
        <p>No tags yet.</p>
      ) : (
        <table className="tags-table">
          <thead>
            <tr>
              <th>ID</th>
              <th>Name</th>
              <th>Color</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {tags.map(tag => (
              <tr key={tag.id}>
                <td>{tag.id}</td>
                <td>
                  <span
                    style={{
                      backgroundColor: tag.color,
                      color: 'white',
                      padding: '2px 6px',
                      borderRadius: '4px'
                    }}
                  >
                    {tag.name}
                  </span>
                </td>
                <td>
                  <span
                    style={{
                      display: 'inline-block',
                      width: '20px',
                      height: '20px',
                      backgroundColor: tag.color,
                      borderRadius: '4px',
                      border: '1px solid #ddd',
                      verticalAlign: 'middle',
                      marginRight: '6px'
                    }}
                  ></span>
                  {tag.color}
                </td>
                <td>
                  <button onClick={() => openModal(tag)}>Edit</button>
                  <button onClick={() => setDeleteTag(tag)}>Delete</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}

      {showModal && (
        <div className="modal">
          <div className="modal-content">
            <h3>{editingTag ? 'Edit Tag' : 'Add Tag'}</h3>
            {error && <p className="error">{error}</p>}
            <form onSubmit={handleSubmit}>
              <input
                type="text"
                placeholder="Name"
                value={formData.name}
                onChange={e => setFormData({ ...formData, name: e.target.value })}
                required
              />
              <input
                type="color"
                value={formData.color}
                onChange={e => setFormData({ ...formData, color: e.target.value })}
              />
              <div className="modal-actions">
                <button type="button" onClick={closeModal}>Cancel</button>
                <button type="submit">{editingTag ? 'Update' : 'Create'}</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {deleteTag && (
        <div className="modal">
          <div className="modal-content">
            <h3>Delete Tag</h3>
            <p>Are you sure you want to delete "{deleteTag.name}"?</p>
            <div className="modal-actions">
              <button onClick={() => setDeleteTag(null)}>Cancel</button>
              <button onClick={handleDelete}>Delete</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
