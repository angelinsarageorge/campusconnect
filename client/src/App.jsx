import { useEffect, useMemo, useState } from 'react';

const API_BASE = (import.meta.env.VITE_API_URL || '').replace(/\/$/, '');

const CATEGORIES = ['Technology', 'Cultural', 'Sports', 'Workshop', 'Seminar', 'General'];

const INITIAL_EVENT_FORM = {
  title: '',
  category: 'Technology',
  date: '',
  venue: '',
  description: ''
};

function formatDate(dateValue) {
  if (!dateValue) return 'TBA';
  const parsed = new Date(dateValue);
  if (Number.isNaN(parsed.getTime())) return 'TBA';
  return parsed.toLocaleDateString(undefined, {
    weekday: 'short',
    year: 'numeric',
    month: 'short',
    day: 'numeric'
  });
}

function formatDateTime(dateValue) {
  if (!dateValue) return '';
  const parsed = new Date(dateValue);
  if (Number.isNaN(parsed.getTime())) return '';
  return parsed.toLocaleString(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });
}

function getBadgeClass(category) {
  const key = (category || 'general').toLowerCase();
  return `badge badge-${CATEGORIES.map((c) => c.toLowerCase()).includes(key) ? key : 'general'}`;
}

export default function App() {
  const [activeTab, setActiveTab] = useState('events');
  const [events, setEvents] = useState([]);
  const [registrations, setRegistrations] = useState([]);
  const [loadingEvents, setLoadingEvents] = useState(true);
  const [loadingRegs, setLoadingRegs] = useState(false);

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');

  const [eventForm, setEventForm] = useState(INITIAL_EVENT_FORM);
  const [submittingEvent, setSubmittingEvent] = useState(false);

  const [selectedEvent, setSelectedEvent] = useState(null);
  const [regForm, setRegForm] = useState({ name: '', email: '' });
  const [submittingReg, setSubmittingReg] = useState(false);

  const [deletingId, setDeletingId] = useState(null);
  const [alert, setAlert] = useState(null);

  function showAlert(type, message) {
    setAlert({ type, message });
  }

  async function fetchEvents() {
    setLoadingEvents(true);
    try {
      const response = await fetch(`${API_BASE}/api/events`);
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || 'Could not load events.');
      }
      setEvents(Array.isArray(data) ? data : []);
      if (selectedEvent) {
        const updated = data.find((ev) => ev._id === selectedEvent._id);
        setSelectedEvent(updated || null);
      }
    } catch (error) {
      showAlert('error', error.message || 'Unable to connect to the backend API.');
    } finally {
      setLoadingEvents(false);
    }
  }

  async function fetchRegistrations() {
    setLoadingRegs(true);
    try {
      const response = await fetch(`${API_BASE}/api/registrations`);
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || 'Could not load registrations.');
      }
      setRegistrations(Array.isArray(data) ? data : []);
    } catch (error) {
      showAlert('error', error.message || 'Unable to load registrations.');
    } finally {
      setLoadingRegs(false);
    }
  }

  useEffect(() => {
    fetchEvents();
    fetchRegistrations();
  }, []);

  const filteredEvents = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return events.filter((event) => {
      const matchesCategory =
        selectedCategory === 'All' || event.category === selectedCategory;
      const matchesSearch =
        !query ||
        event.title.toLowerCase().includes(query) ||
        event.description.toLowerCase().includes(query) ||
        event.venue.toLowerCase().includes(query);
      return matchesCategory && matchesSearch;
    });
  }, [events, searchQuery, selectedCategory]);

  const totalRegistrations = useMemo(
    () => events.reduce((sum, event) => sum + (event.registrations?.length || 0), 0),
    [events]
  );

  const uniqueCategoriesCount = useMemo(
    () => new Set(events.map((event) => event.category)).size,
    [events]
  );

  async function handleCreateEvent(e) {
    e.preventDefault();
    setSubmittingEvent(true);
    setAlert(null);

    try {
      const response = await fetch(`${API_BASE}/api/events`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(eventForm)
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || 'Failed to add event.');
      }

      setEvents((prev) =>
        [...prev, data].sort((a, b) => new Date(a.date) - new Date(b.date))
      );
      setEventForm(INITIAL_EVENT_FORM);
      setActiveTab('events');
      showAlert('success', `Event "${data.title}" was added successfully.`);
    } catch (error) {
      showAlert('error', error.message || 'Failed to add event.');
    } finally {
      setSubmittingEvent(false);
    }
  }

  async function handleDeleteEvent(event) {
    const confirmed = window.confirm(
      `Delete "${event.title}" and all of its registrations?`
    );
    if (!confirmed) return;

    setDeletingId(event._id);
    setAlert(null);

    try {
      const response = await fetch(`${API_BASE}/api/events/${event._id}`, {
        method: 'DELETE'
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || 'Failed to delete event.');
      }

      setEvents((prev) => prev.filter((item) => item._id !== event._id));
      if (selectedEvent?._id === event._id) {
        setSelectedEvent(null);
      }
      fetchRegistrations();
      showAlert('success', `Deleted "${event.title}".`);
    } catch (error) {
      showAlert('error', error.message || 'Failed to delete event.');
    } finally {
      setDeletingId(null);
    }
  }

  function openEventModal(event) {
    setSelectedEvent(event);
    setRegForm({ name: '', email: '' });
  }

  async function handleRegister(e) {
    e.preventDefault();
    if (!selectedEvent) return;

    setSubmittingReg(true);
    setAlert(null);

    try {
      const response = await fetch(
        `${API_BASE}/api/events/${selectedEvent._id}/register`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(regForm)
        }
      );
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || 'Registration failed.');
      }

      setEvents((prev) =>
        prev.map((item) => (item._id === data.event._id ? data.event : item))
      );
      setSelectedEvent(data.event);
      setRegForm({ name: '', email: '' });
      fetchRegistrations();
      showAlert('success', data.message || 'Registration successful!');
    } catch (error) {
      showAlert('error', error.message || 'Registration failed.');
    } finally {
      setSubmittingReg(false);
    }
  }

  function handleTabChange(tab) {
    setActiveTab(tab);
    if (tab === 'registrations') {
      fetchRegistrations();
    }
  }

  return (
    <div className="app-shell">
      <header className="navbar">
        <div className="navbar-inner">
          <div className="brand" onClick={() => handleTabChange('events')}>
            <div className="brand-mark">CC</div>
            <div>
              <div className="brand-name">CampusConnect</div>
              <div className="brand-tag">Campus Event Management</div>
            </div>
          </div>

          <nav className="nav-links" aria-label="Primary navigation">
            <button
              type="button"
              className={`nav-btn ${activeTab === 'events' ? 'active' : ''}`}
              onClick={() => handleTabChange('events')}
            >
              Events
              <span className="nav-count">{events.length}</span>
            </button>
            <button
              type="button"
              className={`nav-btn ${activeTab === 'add' ? 'active' : ''}`}
              onClick={() => handleTabChange('add')}
            >
              + Add Event
            </button>
            <button
              type="button"
              className={`nav-btn ${activeTab === 'registrations' ? 'active' : ''}`}
              onClick={() => handleTabChange('registrations')}
            >
              Registrations
              <span className="nav-count">{totalRegistrations}</span>
            </button>
          </nav>
        </div>
      </header>

      <section className="hero">
        <div className="hero-inner">
          <div>
            <h1>Discover what&apos;s happening on campus</h1>
            <p>
              Browse upcoming workshops, tech talks, cultural fests, and sports
              meets. Register in seconds or add a new campus event.
            </p>
          </div>

          <div className="stats-row">
            <div className="stat-card">
              <div className="stat-value">{events.length}</div>
              <div className="stat-label">Upcoming Events</div>
            </div>
            <div className="stat-card">
              <div className="stat-value">{totalRegistrations}</div>
              <div className="stat-label">Registrations</div>
            </div>
            <div className="stat-card">
              <div className="stat-value">{uniqueCategoriesCount}</div>
              <div className="stat-label">Categories</div>
            </div>
          </div>
        </div>
      </section>

      <main className="container">
        {alert && (
          <div className={`alert alert-${alert.type}`} role="alert">
            <span>{alert.message}</span>
            <button
              type="button"
              className="alert-close"
              aria-label="Dismiss message"
              onClick={() => setAlert(null)}
            >
              ×
            </button>
          </div>
        )}

        {activeTab === 'events' && (
          <>
            <div className="toolbar">
              <input
                type="search"
                className="search-input"
                placeholder="Search by event title, description, or venue..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
              <select
                className="category-select"
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                aria-label="Filter by category"
              >
                <option value="All">All Categories</option>
                {CATEGORIES.map((category) => (
                  <option key={category} value={category}>
                    {category}
                  </option>
                ))}
              </select>
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => handleTabChange('add')}
              >
                + Add Event
              </button>
            </div>

            {loadingEvents ? (
              <div className="state-box">
                <h3>Loading campus events...</h3>
                <p>Fetching the latest schedule from the server.</p>
              </div>
            ) : filteredEvents.length === 0 ? (
              <div className="state-box">
                <h3>
                  {events.length === 0
                    ? 'No campus events yet'
                    : 'No events match your filter'}
                </h3>
                <p>
                  {events.length === 0
                    ? 'Be the first to publish an upcoming event on CampusConnect.'
                    : 'Try clearing your search or choosing a different category.'}
                </p>
                {events.length === 0 ? (
                  <button
                    type="button"
                    className="btn btn-primary"
                    onClick={() => handleTabChange('add')}
                  >
                    Create First Event
                  </button>
                ) : (
                  <button
                    type="button"
                    className="btn btn-secondary"
                    onClick={() => {
                      setSearchQuery('');
                      setSelectedCategory('All');
                    }}
                  >
                    Clear Filters
                  </button>
                )}
              </div>
            ) : (
              <div className="events-grid">
                {filteredEvents.map((event) => (
                  <article className="event-card" key={event._id}>
                    <div className="event-card-top">
                      <span className={getBadgeClass(event.category)}>
                        {event.category}
                      </span>
                      <span className="reg-pill">
                        {event.registrations?.length || 0} registered
                      </span>
                    </div>

                    <h2 className="event-title">{event.title}</h2>
                    <p className="event-desc">{event.description}</p>

                    <div className="event-meta">
                      <div>
                        <strong>Date:</strong> {formatDate(event.date)}
                      </div>
                      <div>
                        <strong>Venue:</strong> {event.venue}
                      </div>
                    </div>

                    <div className="event-actions">
                      <button
                        type="button"
                        className="btn btn-primary"
                        onClick={() => openEventModal(event)}
                      >
                        Details &amp; Register
                      </button>
                      <button
                        type="button"
                        className="btn btn-danger"
                        disabled={deletingId === event._id}
                        onClick={() => handleDeleteEvent(event)}
                      >
                        {deletingId === event._id ? 'Deleting...' : 'Delete'}
                      </button>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </>
        )}

        {activeTab === 'add' && (
          <section className="panel">
            <div className="panel-header">
              <div>
                <h2>Add a New Campus Event</h2>
                <p className="panel-subtitle">
                  Events are saved in MongoDB and appear instantly on the dashboard.
                </p>
              </div>
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => handleTabChange('events')}
              >
                Back to Events
              </button>
            </div>

            <form onSubmit={handleCreateEvent}>
              <div className="form-grid">
                <div className="form-field">
                  <label htmlFor="event-title">Event Title</label>
                  <input
                    id="event-title"
                    type="text"
                    required
                    placeholder="e.g., Docker & Cloud Workshop"
                    value={eventForm.title}
                    onChange={(e) =>
                      setEventForm({ ...eventForm, title: e.target.value })
                    }
                  />
                </div>

                <div className="form-field">
                  <label htmlFor="event-category">Category</label>
                  <select
                    id="event-category"
                    required
                    value={eventForm.category}
                    onChange={(e) =>
                      setEventForm({ ...eventForm, category: e.target.value })
                    }
                  >
                    {CATEGORIES.map((category) => (
                      <option key={category} value={category}>
                        {category}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="form-field">
                  <label htmlFor="event-date">Date</label>
                  <input
                    id="event-date"
                    type="date"
                    required
                    value={eventForm.date}
                    onChange={(e) =>
                      setEventForm({ ...eventForm, date: e.target.value })
                    }
                  />
                </div>

                <div className="form-field">
                  <label htmlFor="event-venue">Venue</label>
                  <input
                    id="event-venue"
                    type="text"
                    required
                    placeholder="e.g., Main Auditorium, Block A"
                    value={eventForm.venue}
                    onChange={(e) =>
                      setEventForm({ ...eventForm, venue: e.target.value })
                    }
                  />
                </div>

                <div className="form-field full">
                  <label htmlFor="event-description">Description</label>
                  <textarea
                    id="event-description"
                    required
                    placeholder="Briefly describe what students will learn or experience."
                    value={eventForm.description}
                    onChange={(e) =>
                      setEventForm({ ...eventForm, description: e.target.value })
                    }
                  />
                </div>
              </div>

              <div className="form-actions">
                <button
                  type="submit"
                  className="btn btn-primary"
                  disabled={submittingEvent}
                >
                  {submittingEvent ? 'Publishing...' : 'Publish Event'}
                </button>
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => setEventForm(INITIAL_EVENT_FORM)}
                >
                  Reset Form
                </button>
              </div>
            </form>
          </section>
        )}

        {activeTab === 'registrations' && (
          <section className="panel">
            <div className="panel-header">
              <div>
                <h2>Student Registrations</h2>
                <p className="panel-subtitle">
                  Live list of students registered across all campus events.
                </p>
              </div>
              <button
                type="button"
                className="btn btn-secondary"
                onClick={fetchRegistrations}
                disabled={loadingRegs}
              >
                {loadingRegs ? 'Refreshing...' : 'Refresh'}
              </button>
            </div>

            {loadingRegs ? (
              <div className="state-box">
                <h3>Loading registrations...</h3>
              </div>
            ) : registrations.length === 0 ? (
              <div className="state-box">
                <h3>No registrations yet</h3>
                <p>Open any event card and register a student to see it here.</p>
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={() => handleTabChange('events')}
                >
                  Browse Events
                </button>
              </div>
            ) : (
              <div className="table-wrap">
                <table>
                  <thead>
                    <tr>
                      <th>Student Name</th>
                      <th>Email</th>
                      <th>Event</th>
                      <th>Category</th>
                      <th>Event Date</th>
                      <th>Registered At</th>
                    </tr>
                  </thead>
                  <tbody>
                    {registrations.map((reg) => (
                      <tr key={reg.id}>
                        <td>{reg.name}</td>
                        <td>{reg.email}</td>
                        <td>{reg.eventTitle}</td>
                        <td>
                          <span className={getBadgeClass(reg.eventCategory)}>
                            {reg.eventCategory}
                          </span>
                        </td>
                        <td>{formatDate(reg.eventDate)}</td>
                        <td>{formatDateTime(reg.registeredAt)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        )}
      </main>

      {selectedEvent && (
        <div
          className="modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="modal-event-title"
          onClick={(e) => {
            if (e.target === e.currentTarget) setSelectedEvent(null);
          }}
        >
          <div className="modal">
            <div className="modal-header">
              <div>
                <span className={getBadgeClass(selectedEvent.category)}>
                  {selectedEvent.category}
                </span>
                <h2 id="modal-event-title">{selectedEvent.title}</h2>
              </div>
              <button
                type="button"
                className="icon-close"
                aria-label="Close details"
                onClick={() => setSelectedEvent(null)}
              >
                ×
              </button>
            </div>

            <p className="modal-description">{selectedEvent.description}</p>

            <div className="modal-meta">
              <div>
                <strong>Date:</strong> {formatDate(selectedEvent.date)}
              </div>
              <div>
                <strong>Venue:</strong> {selectedEvent.venue}
              </div>
              <div>
                <strong>Registered:</strong>{' '}
                {selectedEvent.registrations?.length || 0}
              </div>
            </div>

            <div className="modal-section">
              <h3>Register for this Event</h3>
              <form onSubmit={handleRegister}>
                <div className="form-grid">
                  <div className="form-field">
                    <label htmlFor="student-name">Student Name</label>
                    <input
                      id="student-name"
                      type="text"
                      required
                      placeholder="Enter your full name"
                      value={regForm.name}
                      onChange={(e) =>
                        setRegForm({ ...regForm, name: e.target.value })
                      }
                    />
                  </div>
                  <div className="form-field">
                    <label htmlFor="student-email">Student Email</label>
                    <input
                      id="student-email"
                      type="email"
                      required
                      placeholder="student@college.edu"
                      value={regForm.email}
                      onChange={(e) =>
                        setRegForm({ ...regForm, email: e.target.value })
                      }
                    />
                  </div>
                </div>
                <div className="form-actions">
                  <button
                    type="submit"
                    className="btn btn-primary"
                    disabled={submittingReg}
                  >
                    {submittingReg ? 'Registering...' : 'Confirm Registration'}
                  </button>
                  <button
                    type="button"
                    className="btn btn-secondary"
                    onClick={() => setSelectedEvent(null)}
                  >
                    Close
                  </button>
                </div>
              </form>
            </div>

            <div className="modal-section">
              <h3>
                Registered Students ({selectedEvent.registrations?.length || 0})
              </h3>
              {!selectedEvent.registrations ||
              selectedEvent.registrations.length === 0 ? (
                <p className="panel-subtitle">
                  No students registered yet. Be the first!
                </p>
              ) : (
                <ul className="reg-list">
                  {selectedEvent.registrations.map((reg) => (
                    <li key={reg._id || reg.email}>
                      <strong>{reg.name}</strong>
                      <span className="reg-email">{reg.email}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </div>
      )}

      <footer className="footer">
        CampusConnect &bull; Built with React, Express, CommonJS &amp; MongoDB &bull; Deployed on AWS EC2 via GitHub Actions
      </footer>
    </div>
  );
}
