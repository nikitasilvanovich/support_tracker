import { useState, useEffect } from 'react';
import apiService from '../services/api';
import { Modal } from './UI';

export default function Tickets() {
  const [tickets, setTickets] = useState([]);
  const [statuses, setStatuses] = useState([]);
  const [tags, setTags] = useState([]);
  const [loading, setLoading] = useState(false);
  const [currentTicket, setCurrentTicket] = useState(null);
  const [showTicketModal, setShowTicketModal] = useState(false);
  const [user, setUser] = useState(null);

  const [filters, setFilters] = useState({
    status_id: '',
    admin_id: '',
    search: '',
    sort_field: 'created_at',
    sort_direction: 'desc'
  });

  const [ticketFormData, setTicketFormData] = useState({
    title: '',
    description: '',
    status_id: '',
    admin_id: '',
    selectedTags: []
  });

  const [responseMessage, setResponseMessage] = useState('');

  useEffect(() => {
    loadInitialData();
  }, []);

  useEffect(() => {
    loadTickets();
  }, [filters]);

  const loadInitialData = async () => {
    try {
      const [userRes, statusesRes, tagsRes] = await Promise.all([
        apiService.getCurrentUser(),
        apiService.getStatuses(),
        apiService.getTags()
      ]);
      setUser(userRes.user);
      setStatuses(statusesRes.statuses || []);
      setTags(tagsRes.tags || []);
    } catch (e) {
      console.error('Failed to load initial data', e);
    }
  };

  const loadTickets = async () => {
    setLoading(true);
    try {
      const params = {};
      if (filters.status_id) params.status_id = filters.status_id;
      if (filters.admin_id) params.admin_id = filters.admin_id;
      if (filters.search) params.search = filters.search;
      if (filters.sort_field) params.sort_field = filters.sort_field;
      if (filters.sort_direction) params.sort_direction = filters.sort_direction;

      const res = await apiService.getTickets(params);
      setTickets(res.tickets || []);
    } catch (e) {
      console.error('Failed to load tickets', e);
    } finally {
      setLoading(false);
    }
  };

  const handleViewTicket = async (ticketId) => {
    try {
      const res = await apiService.getTicket(ticketId);
      const ticket = res.ticket;
      setCurrentTicket(ticket);
      setTicketFormData({
        title: ticket.title,
        description: ticket.description,
        status_id: ticket.status_id,
        admin_id: ticket.admin_id || '',
        selectedTags: ticket.tags.map(t => t.id)
      });
      setShowTicketModal(true);
    } catch (e) {
      console.error('Failed to load ticket', e);
    }
  };

  const handleCloseTicketModal = () => {
    setShowTicketModal(false);
    setCurrentTicket(null);
    setResponseMessage('');
  };

  const handleUpdateTicket = async (e) => {
    e.preventDefault();
    if (!currentTicket) return;

    try {
      await apiService.updateTicket(currentTicket.id, {
        title: ticketFormData.title,
        description: ticketFormData.description,
        status_id: ticketFormData.status_id,
        admin_id: ticketFormData.admin_id || null
      });
      await apiService.updateTicketTags(currentTicket.id, ticketFormData.selectedTags);
      loadTickets();
      handleViewTicket(currentTicket.id);
    } catch (e) {
      console.error('Failed to update ticket', e);
    }
  };

  const handleAddResponse = async (e) => {
    e.preventDefault();
    if (!currentTicket || !responseMessage.trim()) return;

    try {
      await apiService.addTicketResponse(currentTicket.id, responseMessage);
      setResponseMessage('');
      handleViewTicket(currentTicket.id);
    } catch (e) {
      console.error('Failed to add response', e);
    }
  };

  const handleTagToggle = (tagId) => {
    setTicketFormData(prev => ({
      ...prev,
      selectedTags: prev.selectedTags.includes(tagId)
        ? prev.selectedTags.filter(id => id !== tagId)
        : [...prev.selectedTags, tagId]
    }));
  };

  return (
    <div className="tickets-page">
      <div className="tickets-header">
        <h2>Support Tickets</h2>
      </div>

      <div className="tickets-filters-bar">
        <input
          type="text"
          className="filter-input"
          placeholder="Search..."
          value={filters.search}
          onChange={e => setFilters({ ...filters, search: e.target.value })}
        />
        <select
          className="filter-select"
          value={filters.status_id}
          onChange={e => setFilters({ ...filters, status_id: e.target.value })}
        >
          <option value="">All Statuses</option>
          {statuses.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
        </select>
        <select
          className="filter-select"
          value={filters.admin_id}
          onChange={e => setFilters({ ...filters, admin_id: e.target.value })}
        >
          <option value="">All Admins</option>
          {user && <option value={user.id}>My Tickets</option>}
        </select>
      </div>

      {loading ? (
        <p className="loading-message">Loading...</p>
      ) : (
        <table className="tickets-table">
          <thead>
            <tr>
              <th>ID</th>
              <th>Title</th>
              <th>Client</th>
              <th>Status</th>
              <th>Admin</th>
              <th>Created</th>
              <th>Updated</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {tickets.length === 0 ? (
              <tr><td colSpan="8" className="empty-state">No tickets found</td></tr>
            ) : tickets.map(ticket => (
              <tr key={ticket.id}>
                <td>#{ticket.id}</td>
                <td>{ticket.title}</td>
                <td>{ticket.client_username}</td>
                <td>{ticket.status_name}</td>
                <td>{ticket.admin_username || 'Unassigned'}</td>
                <td>{ticket.created_at}</td>
                <td>{ticket.updated_at}</td>
                <td>
                  <button className="btn btn-small" onClick={() => handleViewTicket(ticket.id)}>
                    Manage
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}

      {showTicketModal && currentTicket && (
        <Modal isOpen={showTicketModal} onClose={handleCloseTicketModal} title={`Ticket #${currentTicket.id}`}>
          <div className="modal-body">
          <form onSubmit={handleUpdateTicket} className="ticket-form">
            <div className="form-group">
              <label>Title</label>
              <input
                type="text"
                value={ticketFormData.title}
                onChange={e => setTicketFormData({ ...ticketFormData, title: e.target.value })}
              />
            </div>
            <div className="form-group">
              <label>Description</label>
              <textarea
                value={ticketFormData.description}
                onChange={e => setTicketFormData({ ...ticketFormData, description: e.target.value })}
                rows="4"
              />
            </div>
            <div className="form-group">
              <label>Status</label>
              <select
                value={ticketFormData.status_id}
                onChange={e => setTicketFormData({ ...ticketFormData, status_id: e.target.value })}
              >
                {statuses.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label>Assign to Admin</label>
              <select
                value={ticketFormData.admin_id}
                onChange={e => setTicketFormData({ ...ticketFormData, admin_id: e.target.value })}
              >
                <option value="">Unassigned</option>
                {user && <option value={user.id}>{user.username} (Me)</option>}
              </select>
            </div>
            <div className="form-group">
              <label>Tags</label>
              <div className="tags-checkboxes">
                {tags.map(tag => (
                  <label key={tag.id} className="tag-checkbox-label">
                    <input
                      type="checkbox"
                      checked={ticketFormData.selectedTags.includes(tag.id)}
                      onChange={() => handleTagToggle(tag.id)}
                    />
                    <span>{tag.name}</span>
                  </label>
                ))}
              </div>
            </div>
            <button type="submit" className="btn btn-primary">Update Ticket</button>
          </form>

          <hr className="section-divider" />

          <div className="responses-section">
            <h4>Responses</h4>
            {currentTicket.responses?.length > 0 && (
              <div className="responses-list">
                {currentTicket.responses.map(r => (
                  <div key={r.id} className="response-item">
                    <div className="response-header">
                      <strong>{r.admin_username}</strong>
                      <span className="response-date">{r.created_at}</span>
                    </div>
                    <div className="response-message">{r.message}</div>
                  </div>
                ))}
              </div>
            )}
            
            <form onSubmit={handleAddResponse} className="response-form">
              <textarea
                placeholder="Add response..."
                value={responseMessage}
                onChange={e => setResponseMessage(e.target.value)}
                rows="3"
              />
              <button type="submit" className="btn btn-secondary">Add Response</button>
            </form>
          </div>
          </div>
        </Modal>
      )}
    </div>
  );
}
