import { useState, useEffect } from 'react';
import apiService from '../services/api';
import '../index.css';
import { formatDate } from '../services/utils';

export default function ClientTickets({ user }) {
  const [tickets, setTickets] = useState([]);
  const [statuses, setStatuses] = useState([]);
  const [loading, setLoading] = useState(false);
  const [filters, setFilters] = useState({ status: '', search: '', sort: 'created_at-desc' });
  const [currentTicket, setCurrentTicket] = useState(null);
  const [showCreate, setShowCreate] = useState(false);
  const [newTicket, setNewTicket] = useState({ title: '', description: '' });
  const [error, setError] = useState('');

  useEffect(() => {
    loadStatuses();
    loadTickets();
  }, [filters]);

  const loadStatuses = async () => {
    try {
      const res = await apiService.getStatuses();
      setStatuses(res.statuses || []);
    } catch (e) {
      console.error('Statuses load error', e);
    }
  };

  const loadTickets = async () => {
    setLoading(true);
    try {
      const res = await apiService.getTickets({
        status_id: filters.status,
        search: filters.search,
        sort_field: filters.sort.split('-')[0],
        sort_direction: filters.sort.split('-')[1],
      });
      setTickets(res.tickets || []);
    } catch (e) {
      console.error('Tickets load error', e);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateTicket = async (e) => {
    e.preventDefault();
    if (!newTicket.title || !newTicket.description) {
      setError('Fill all fields');
      return;
    }
    try {
      await apiService.createTicket(newTicket);
      setShowCreate(false);
      setNewTicket({ title: '', description: '' });
      setError('');
      loadTickets();
    } catch (e) {
      setError(e.message || 'Failed to create ticket');
    }
  };

  return (
    <div className="tickets-page">
      <div className="tickets-header">
        <h2>My Support Tickets</h2>
        <button className="btn btn-primary" onClick={() => setShowCreate(true)}>
          Create Ticket
        </button>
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
          value={filters.status}
          onChange={e => setFilters({ ...filters, status: e.target.value })}
        >
          <option value="">All Statuses</option>
          {statuses.map(s => (
            <option key={s.id} value={s.id}>{s.name}</option>
          ))}
        </select>
        <select
          className="filter-select"
          value={filters.sort}
          onChange={e => setFilters({ ...filters, sort: e.target.value })}
        >
          <option value="created_at-desc">Newest First</option>
          <option value="created_at-asc">Oldest First</option>
        </select>
      </div>

      {loading ? (
        <p className="loading-message">Loading tickets...</p>
      ) : tickets.length === 0 ? (
        <p className="empty-state">No tickets yet.</p>
      ) : (
        <table className="tickets-table">
          <thead>
            <tr>
              <th>ID</th>
              <th>Title</th>
              <th>Status</th>
              <th>Created</th>
              <th>Updated</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {tickets.map(ticket => (
              <tr key={ticket.id}>
                <td>#{ticket.id}</td>
                <td>{ticket.title}</td>
                <td>{ticket.status_name}</td>
                <td>{formatDate(ticket.created_at)}</td>
                <td>{formatDate(ticket.updated_at)}</td>
                <td>
                  <button 
                    className="btn btn-small"
                    onClick={async () => {
                      const res = await apiService.getTicket(ticket.id);
                      setCurrentTicket(res.ticket);
                    }}
                  >
                    View
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}

      {showCreate && (
        <div className="modal">
          <div className="modal-content">
            <h3>Create Ticket</h3>
            {error && <p className="error">{error}</p>}
            <form onSubmit={handleCreateTicket}>
              <div className="form-group">
                <label>Title</label>
                <input
                  type="text"
                  placeholder="Title"
                  value={newTicket.title}
                  onChange={e => setNewTicket({ ...newTicket, title: e.target.value })}
                />
              </div>
              <div className="form-group">
                <label>Description</label>
                <textarea
                  placeholder="Description"
                  value={newTicket.description}
                  onChange={e => setNewTicket({ ...newTicket, description: e.target.value })}
                  rows="5"
                />
              </div>
              <div className="modal-actions">
                <button type="button" onClick={() => { setShowCreate(false); setError(''); }}>
                  Cancel
                </button>
                <button type="submit">Create</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {currentTicket && (
        <div className="modal">
          <div className="modal-content">
            <h3>Ticket #{currentTicket.id}</h3>
            <div className="form-group">
              <label>Title</label>
              <div className="ticket-desc">{currentTicket.title}</div>
            </div>
            <div className="form-group">
              <label>Status</label>
              <div className="ticket-desc">{currentTicket.status_name}</div>
            </div>
            <div className="form-group">
              <label>Description</label>
              <div className="ticket-desc">{currentTicket.description}</div>
            </div>
            {currentTicket.responses?.length > 0 && (
              <div className="responses-section">
                <h4>Responses</h4>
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
              </div>
            )}
            <div className="modal-actions">
              <button onClick={() => setCurrentTicket(null)}>Close</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
