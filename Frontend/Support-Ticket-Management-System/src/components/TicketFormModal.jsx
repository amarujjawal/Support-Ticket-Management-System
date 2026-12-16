import { useState } from 'react'
import Icon from './Icon.jsx'

const initialForm = {
  customerName: '',
  customerEmail: '',
  subject: '',
  description: '',
  priority: 'Medium',
}

function TicketFormModal({ onClose, onCreate }) {
  const [form, setForm] = useState(initialForm)
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)

  function updateField(event) {
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }))
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')
    setSaving(true)

    try {
      await onCreate(form)
    } catch (requestError) {
      setError(requestError.message)
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="modal-backdrop" onMouseDown={(event) => {
      if (event.target === event.currentTarget) onClose()
    }}>
      <section aria-labelledby="create-ticket-title" aria-modal="true" className="modal-card" role="dialog">
        <header className="modal-header">
          <div>
            <h2 id="create-ticket-title">Create a ticket</h2>
            <p>Capture the customer's request and assign its priority.</p>
          </div>
          <button aria-label="Close dialog" className="icon-button" onClick={onClose} type="button">
            <Icon name="close" />
          </button>
        </header>
        <form className="modal-body" onSubmit={handleSubmit}>
          <div className="form-row">
            <div className="field">
              <label htmlFor="customer-name">Customer name</label>
              <input autoComplete="name" id="customer-name" maxLength="100" name="customerName" onChange={updateField} required value={form.customerName} />
            </div>
            <div className="field">
              <label htmlFor="customer-email">Customer email</label>
              <input autoComplete="email" id="customer-email" maxLength="254" name="customerEmail" onChange={updateField} required type="email" value={form.customerEmail} />
            </div>
          </div>
          <div className="field">
            <label htmlFor="ticket-subject">Subject</label>
            <input id="ticket-subject" maxLength="160" name="subject" onChange={updateField} required value={form.subject} />
          </div>
          <div className="field">
            <label htmlFor="ticket-description">Description</label>
            <textarea id="ticket-description" maxLength="5000" name="description" onChange={updateField} required value={form.description} />
          </div>
          <div className="field">
            <label htmlFor="ticket-priority">Priority</label>
            <select id="ticket-priority" name="priority" onChange={updateField} value={form.priority}>
              <option>Low</option>
              <option>Medium</option>
              <option>High</option>
            </select>
          </div>
          {error && <div className="inline-error" role="alert">{error}</div>}
          <div className="modal-footer">
            <button className="secondary-button" onClick={onClose} type="button">Cancel</button>
            <button className="primary-button" disabled={saving} type="submit">
              <Icon name="plus" />{saving ? 'Creating…' : 'Create ticket'}
            </button>
          </div>
        </form>
      </section>
    </div>
  )
}

export default TicketFormModal
