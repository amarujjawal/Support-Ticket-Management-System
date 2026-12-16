import Icon from './Icon.jsx'

function formatDate(value) {
  return new Intl.DateTimeFormat(undefined, {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(new Date(value))
}

function TicketDetailsModal({ error, loading, ticket, onClose }) {
  return (
    <div className="modal-backdrop" onMouseDown={(event) => {
      if (event.target === event.currentTarget) onClose()
    }}>
      <section aria-labelledby="ticket-details-title" aria-modal="true" className="modal-card" role="dialog">
        <header className="modal-header">
          <div>
            <p>Ticket #{ticket._id.slice(-6).toUpperCase()}</p>
            <h2 id="ticket-details-title">{ticket.subject}</h2>
          </div>
          <button aria-label="Close dialog" className="icon-button" onClick={onClose} type="button">
            <Icon name="close" />
          </button>
        </header>
        <div className="modal-body">
          {error && <div className="inline-error" role="alert">{error}</div>}
          {loading ? (
            <div className="loading-state" role="status">Loading ticket details…</div>
          ) : (
            <>
              <div className="details-meta">
                <span className={`badge ${ticket.status.toLowerCase().replace(' ', '-')}`}>{ticket.status}</span>
                <span className={`priority ${ticket.priority.toLowerCase()}`}>
                  <span className="priority-mark" />{ticket.priority} priority
                </span>
              </div>
              <div className="details-customer">
                <strong>{ticket.customerName}</strong>
                <a href={`mailto:${ticket.customerEmail}`}>{ticket.customerEmail}</a>
              </div>
              <div className="details-section">
                <h3>Description</h3>
                <p>{ticket.description}</p>
              </div>
              <div className="details-section">
                <h3>Created</h3>
                <p>{formatDate(ticket.createdAt)}</p>
              </div>
              <div className="details-section">
                <h3>Last updated</h3>
                <p>{formatDate(ticket.updatedAt)}</p>
              </div>
            </>
          )}
        </div>
      </section>
    </div>
  )
}

export default TicketDetailsModal
