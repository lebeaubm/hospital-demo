import { useEffect, useState } from 'react'
import { api } from '../api/client'
import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

const staffTasks = [
  { title: 'Appointments', label: 'Care', description: 'Review requests, schedule visits, and open patient records.', to: '/staff/dashboard' },
  { title: 'Lab results', label: 'Care', description: 'Manage lab orders and review results.', to: '/staff/lab-results' },
  { title: 'Demo EMR', label: 'Care', description: 'View demo charts, visits, and care tasks.', to: '/staff/demo-emr' },
  { title: 'Doctors', label: 'Care', description: 'Browse doctor profiles and specialties.', to: '/doctors' },
  { title: 'Email', label: 'Office', description: 'Send patient emails and review email history.', to: '/staff/emails' },
]
const ownerTasks = [
  { title: 'Appointments', label: 'Care', description: 'Review requests, schedule visits, and open patient records.', to: '/staff/dashboard' },
  { title: 'Lab results', label: 'Care', description: 'Manage lab orders and review results.', to: '/staff/lab-results' },
  { title: 'Doctors', label: 'Care', description: 'Browse doctor profiles and specialties.', to: '/doctors' },
  { title: 'Demo EMR', label: 'Care', description: 'View demo charts, visits, and care tasks.', to: '/staff/demo-emr' },
  { title: 'Email', label: 'Office', description: 'Send patient emails and review email history.', to: '/staff/emails' },
  { title: 'Career applications', label: 'Office', description: 'Review job applications.', to: '/admin/applications' },
  { title: 'Contact messages', label: 'Office', description: 'Review messages from the Contact page.', to: '/admin/contact-messages' },
]
const adminTasks = [
  { title: 'User management', description: 'Manage accounts and user roles.', to: '/admin/users' },
  { title: 'Career applications', description: 'Review job applications.', to: '/admin/applications' },
  { title: 'Contact messages', description: 'Review messages from the Contact page.', to: '/admin/contact-messages' },
]

function OfficeCallbacks() {
  const [query, setQuery] = useState({ page: 1 })
  const [data, setData] = useState(null)
  const [error, setError] = useState(false)

  useEffect(() => {
    const controller = new AbortController()
    api.get('/api/staff/office-callbacks/', { params: query, signal: controller.signal })
      .then(response => setData(response.data))
      .catch(() => {
        if (!controller.signal.aborted) setError(true)
      })
    return () => controller.abort()
  }, [query])

  function loadPage(page) {
    setData(null)
    setError(false)
    setQuery({ page })
  }

  return (
    <section className="portal-admin-section" id="office-callbacks" aria-labelledby="office-callbacks-title">
      <div className="d-flex align-items-center justify-content-between flex-wrap gap-2 mb-3">
        <h2 id="office-callbacks-title">Office callback requests</h2>
        <button className="btn btn-outline-primary" type="button" onClick={() => loadPage(1)}>Refresh requests</button>
      </div>
      {error && <p role="alert">Could not load callback requests. Try refreshing.</p>}
      {!error && !data && <p role="status">Loading callback requests…</p>}
      {data?.count === 0 && <p>No office callback requests yet.</p>}
      {data?.results.map(request => (
        <article className="card p-3 mb-2" key={request.id}>
          <h3 className="h6">{request.practice}</h3>
          <p className="mb-1">{request.contact_name}</p>
          {request.work_phone && <p className="mb-1">Work phone {request.work_phone}</p>}
          {request.work_email && <p className="mb-1">Work email {request.work_email}</p>}
          {request.callback_time && <p className="mb-1">Best time to call {request.callback_time}</p>}
          <time className="small text-muted" dateTime={request.created_at}>{new Date(request.created_at).toLocaleString()}</time>
        </article>
      ))}
      {(data?.previous || data?.next) && (
        <div className="d-flex gap-2 align-items-center">
          <button type="button" className="btn btn-outline-primary" disabled={!data.previous} onClick={() => loadPage(query.page - 1)}>Previous</button>
          <span>Page {query.page}</span>
          <button type="button" className="btn btn-outline-primary" disabled={!data.next} onClick={() => loadPage(query.page + 1)}>Next</button>
        </div>
      )}
    </section>
  )
}

export default function StaffPortal() {
  const { user } = useAuth()
  const isOwner = user?.role === 'OWNER'
  const tasks = isOwner ? ownerTasks : staffTasks
  return (
    <div className="portal-overview">
      <header className="portal-overview__header">
        <p className="page-eyebrow">Your workspace</p>
        <h1>{isOwner ? 'Owner portal' : 'Staff portal'}</h1>
        <p>Manage appointments, patient care, and office tasks.</p>
      </header>
      <div className="portal-task-grid">
        {tasks.map((task) => (
          <Link className="portal-task-card" key={task.to} to={task.to}>
            <span className="page-eyebrow">{task.label}</span>
            <h2>{task.title}</h2>
            <p>{task.description}</p>
            <span className="portal-task-card__action">Open {task.title} <span aria-hidden="true">→</span></span>
          </Link>
        ))}
      </div>
      {['STAFF', 'OWNER', 'ADMIN'].includes(user?.role) && <OfficeCallbacks />}
      {user?.role === 'ADMIN' && <section className="portal-admin-section">
        <h2>Administration</h2>
        <p>Manage accounts and follow up on applications and messages.</p>
        <div className="portal-task-grid">
          {adminTasks.map((task) => <Link className="portal-task-card" key={task.to} to={task.to}>
            <h3>{task.title}</h3>
            <p>{task.description}</p>
            <span className="portal-task-card__action">Open <span aria-hidden="true">→</span></span>
          </Link>)}
        </div>
      </section>}
    </div>
  )
}
