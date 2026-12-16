import { useEffect, useMemo, useState } from 'react'
import { ticketApi } from '../services/api.js'
import Icon from './Icon.jsx'
import TicketDetailsModal from './TicketDetailsModal.jsx'
import TicketFormModal from './TicketFormModal.jsx'
import '../App.css'

const filters = ['All', 'Open', 'In Progress', 'Resolved']
const todayLabel = new Intl.DateTimeFormat(undefined, { dateStyle: 'full' }).format(new Date())

function getInitials(name) {
  return name
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0])
    .join('')
    .toUpperCase()
}

function formatDate(value) {
  return new Intl.DateTimeFormat(undefined, { dateStyle: 'medium' }).format(new Date(value))
}

function Dashboard({ user, onLogout }) {
  const [tickets, setTickets] = useState([])
  const [filter, setFilter] = useState('All')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [createOpen, setCreateOpen] = useState(false)
  const [selectedTicket, setSelectedTicket] = useState(null)
  const [detailsLoading, setDetailsLoading] = useState(false)
  const [detailsError, setDetailsError] = useState('')
  const [changingTicket, setChangingTicket] = useState('')

  useEffect(() => {
    let active = true

    async function loadTickets() {
      try {
        const result = await ticketApi.list()
        if (active) setTickets(result.tickets)
      } catch (requestError) {
        if (requestError.status === 401) {
          onLogout()
          return
        }
        if (active) setError(requestError.message)
      } finally {
        if (active) setLoading(false)
      }
    }

    loadTickets()
    return () => { active = false }
  }, [onLogout])

  const filteredTickets = useMemo(
    () => filter === 'All' ? tickets : tickets.filter((ticket) => ticket.status === filter),
    [filter, tickets],
  )

  const counts = useMemo(() => ({
    all: tickets.length,
    open: tickets.filter((ticket) => ticket.status === 'Open').length,
    inProgress: tickets.filter((ticket) => ticket.status === 'In Progress').length,
    resolved: tickets.filter((ticket) => ticket.status === 'Resolved').length,
  }), [tickets])

  async function createTicket(values) {
    setError('')
    try {
      const result = await ticketApi.create(values)
      setTickets((current) => [result.ticket, ...current])
      setNotice(result.message)
      setCreateOpen(false)
    } catch (requestError) {
      if (requestError.status === 401) onLogout()
      throw requestError
    }
  }

  async function changeStatus(ticketId, status) {
    setError('')
    setNotice('')
    setChangingTicket(ticketId)
    try {
      const result = await ticketApi.updateStatus(ticketId, status)
      setTickets((current) => current.map((ticket) => ticket._id === ticketId ? result.ticket : ticket))
      setSelectedTicket((current) => current?._id === ticketId ? result.ticket : current)
      setNotice(result.message)
    } catch (requestError) {
      if (requestError.status === 401) onLogout()
      setError(requestError.message)
    } finally {
      setChangingTicket('')
    }
  }

  async function viewTicket(ticket) {
    setSelectedTicket(ticket)
    setDetailsError('')
    setDetailsLoading(true)
    try {
      const result = await ticketApi.get(ticket._id)
      setSelectedTicket(result.ticket)
    } catch (requestError) {
      if (requestError.status === 401) onLogout()
      setDetailsError(requestError.message)
    } finally {
      setDetailsLoading(false)
    }
  }

  async function deleteTicket(ticket) {
    if (!window.confirm(`Delete ticket "${ticket.subject}"? This cannot be undone.`)) return

    setError('')
    setNotice('')
    try {
      const result = await ticketApi.remove(ticket._id)
      setTickets((current) => current.filter((item) => item._id !== ticket._id))
      if (selectedTicket?._id === ticket._id) setSelectedTicket(null)
      setNotice(result.message)
    } catch (requestError) {
      if (requestError.status === 401) onLogout()
      setError(requestError.message)
    }
  }

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand">
          <span className="brand-mark"><Icon name="ticket" /></span>
          <span>SupportDesk</span>
        </div>
        <div className="nav-label">Workspace</div>
        <div className="nav-item active"><Icon name="dashboard" />Ticket dashboard</div>
        <div className="sidebar-bottom">
          <div className="help-card">
            <strong>Here to help</strong>
            <p>Your support workspace keeps every customer request in view.</p>
          </div>
          <div className="sidebar-user">
            <span className="avatar">{getInitials(user.email)}</span>
            <div className="sidebar-user-copy">
              <strong>Support agent</strong>
              <span>{user.email}</span>
            </div>
            <button aria-label="Log out" className="icon-button" onClick={onLogout} title="Log out" type="button">
              <Icon name="logout" />
            </button>
          </div>
        </div>
      </aside>

      <main className="main-area">
        <header className="topbar">
          <div className="breadcrumb">Workspace <span aria-hidden="true">/</span> <strong>Tickets</strong></div>
          <div className="topbar-right">
            <span className="topbar-date">{todayLabel}</span>
            <button className="secondary-button" onClick={onLogout} type="button"><Icon name="logout" />Log out</button>
          </div>
        </header>

        <div className="dashboard-content">
          <div className="page-heading">
            <div>
              <div className="eyebrow">SUPPORT OVERVIEW</div>
              <h1>Ticket dashboard</h1>
              <p>Keep track of customer conversations and what needs attention.</p>
            </div>
            <button className="primary-button" onClick={() => setCreateOpen(true)} type="button">
              <Icon name="plus" />Create ticket
            </button>
          </div>

          <section aria-label="Ticket summary" className="stats-grid">
            <StatCard color="#5e60df" icon="inbox" label="Total tickets" value={counts.all} />
            <StatCard color="#d09326" icon="clock" label="Open tickets" value={counts.open} />
            <StatCard color="#4680ce" icon="users" label="In progress" value={counts.inProgress} />
            <StatCard color="#40a879" icon="check" label="Resolved" value={counts.resolved} />
          </section>

          <section aria-label="Tickets" className="ticket-panel">
            <div className="ticket-panel-header">
              <div className="ticket-panel-heading">
                <h2>All tickets</h2>
                <span className="ticket-count">{filteredTickets.length}</span>
              </div>
              <div aria-label="Filter tickets by status" className="filter-tabs" role="tablist">
                {filters.map((status) => (
                  <button
                    aria-selected={filter === status}
                    className={`filter-tab${filter === status ? ' active' : ''}`}
                    key={status}
                    onClick={() => setFilter(status)}
                    role="tab"
                    type="button"
                  >
                    {status}
                  </button>
                ))}
              </div>
            </div>

            {error && <div className="inline-error" role="alert">{error}</div>}
            {notice && <div className="inline-notice" role="status">{notice}</div>}
            {loading ? (
              <div className="loading-state" role="status">Loading your tickets…</div>
            ) : filteredTickets.length === 0 ? (
              <div className="empty-state">
                <strong>{filter === 'All' ? 'No tickets yet' : `No ${filter.toLowerCase()} tickets`}</strong>
                <p>{filter === 'All' ? 'Create a ticket to get your support queue started.' : 'Tickets with this status will show up here.'}</p>
              </div>
            ) : (
              <div className="table-scroll">
                <table className="ticket-table">
                  <thead>
                    <tr>
                      <th scope="col">Ticket ID</th>
                      <th scope="col">Customer</th>
                      <th scope="col">Subject</th>
                      <th scope="col">Priority</th>
                      <th scope="col">Status</th>
                      <th scope="col">Created</th>
                      <th scope="col">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredTickets.map((ticket) => (
                      <tr key={ticket._id}>
                        <td>#{ticket._id.slice(-6).toUpperCase()}</td>
                        <td>
                          <div className="ticket-customer">
                            <span className="customer-avatar">{getInitials(ticket.customerName)}</span>
                            <span className="customer-name">{ticket.customerName}</span>
                          </div>
                        </td>
                        <td><span className="ticket-subject" title={ticket.subject}>{ticket.subject}</span></td>
                        <td>
                          <span className={`priority ${ticket.priority.toLowerCase()}`}>
                            <span className="priority-mark" />{ticket.priority}
                          </span>
                        </td>
                        <td>
                          <select
                            aria-label={`Change status for ${ticket.subject}`}
                            className="status-select"
                            disabled={changingTicket === ticket._id}
                            onChange={(event) => changeStatus(ticket._id, event.target.value)}
                            value={ticket.status}
                          >
                            <option>Open</option>
                            <option>In Progress</option>
                            <option>Resolved</option>
                          </select>
                        </td>
                        <td>{formatDate(ticket.createdAt)}</td>
                        <td>
                          <div className="table-actions">
                            <button aria-label={`View ${ticket.subject}`} className="table-action" onClick={() => viewTicket(ticket)} title="View ticket" type="button">
                              <Icon name="eye" />
                            </button>
                            <button aria-label={`Delete ${ticket.subject}`} className="table-action delete" onClick={() => deleteTicket(ticket)} title="Delete ticket" type="button">
                              <Icon name="trash" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </div>
      </main>

      {createOpen && <TicketFormModal onClose={() => setCreateOpen(false)} onCreate={createTicket} />}
      {selectedTicket && (
        <TicketDetailsModal
          error={detailsError}
          loading={detailsLoading}
          onClose={() => {
            setSelectedTicket(null)
            setDetailsError('')
          }}
          ticket={selectedTicket}
        />
      )}
    </div>
  )
}

function StatCard({ color, icon, label, value }) {
  return (
    <article className="stat-card" style={{ '--stat-color': color, '--stat-tint': `${color}14` }}>
      <div className="stat-card-top">
        <span>{label}</span>
        <span className="stat-icon"><Icon name={icon} /></span>
      </div>
      <strong className="stat-value">{value}</strong>
    </article>
  )
}

export default Dashboard
