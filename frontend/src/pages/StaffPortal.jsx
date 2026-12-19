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

const patientFields = [
  ['First name', 'patient_first_name'],
  ['Last name', 'patient_last_name'],
  ['Date of birth', 'patient_dob'],
  ['Callback number', 'patient_phone'],
  ['ZIP code', 'patient_zip'],
  ['Insurance or payment', 'coverage'],
  ['Service requested', 'service'],
]

const referrerFields = [
  ['First name', 'contact_first_name'],
  ['Last name', 'contact_last_name'],
  ['Role', 'role'],
  ['Organization', 'organization'],
  ['Email', 'contact_email'],
  ['Phone', 'contact_phone'],
  ['Reason for referral', 'reason'],
]

function ReferralDetails({ title, fields, details }) {
  return (
    <div className="col-md-6">
      <h3 className="h6">{title}</h3>
      <dl>
        {fields.map(([label, key]) => (
          <div className="mb-2" key={key}>
            <dt>{label}</dt>
            <dd className="mb-0">{details[key] || '—'}</dd>
          </div>
        ))}
      </dl>
    </div>
  )
}

function SavedReferrals() {
  const [page, setPage] = useState(1)
  const [request, setRequest] = useState(0)
  const [result, setResult] = useState(null)
  const [error, setError] = useState(false)

  useEffect(() => {
    const controller = new AbortController()
    api.get('/api/staff/preview/referrals/', { params: { page }, signal: controller.signal })
      .then(({ data }) => setResult(data))
      .catch(() => {
        if (!controller.signal.aborted) setError(true)
      })
    return () => controller.abort()
  }, [page, request])

  function loadPage(nextPage) {
    setResult(null)
    setError(false)
    setPage(nextPage)
    setRequest(value => value + 1)
  }

  return (
    <section className="portal-admin-section" id="saved-referrals" aria-labelledby="saved-referrals-title">
      <div className="d-flex justify-content-between align-items-start gap-3 flex-wrap">
        <div>
          <h2 id="saved-referrals-title">Saved referrals</h2>
          <p>Demo referrals saved by the preview form.</p>
        </div>
        <button className="btn btn-outline-primary" type="button" onClick={() => loadPage(1)}>Refresh referrals</button>
      </div>
      {error && <p className="alert alert-danger" role="alert">Could not load referrals. Try refreshing the list.</p>}
      {!error && !result && <p role="status">Loading referrals…</p>}
      {result?.count === 0 && <p>No test referrals have been submitted yet.</p>}
      {result?.results.map(({ id, details, created_at }) => (
        <details className="card p-3 mb-2" key={id}>
          <summary>
            <strong>{details.patient_first_name} {details.patient_last_name}</strong>
            {' · '}{details.service}{' · '}
            <time dateTime={created_at}>{new Date(created_at).toLocaleString()}</time>
          </summary>
          <p className="small text-break mt-3">Confirmation ID: {id}</p>
          <div className="row">
            <ReferralDetails title="Patient information" fields={patientFields} details={details} />
            <ReferralDetails title="Referring contact" fields={referrerFields} details={details} />
          </div>
        </details>
      ))}
      {(result?.previous || result?.next) && (
        <div className="d-flex align-items-center gap-2 mt-3">
          <button className="btn btn-outline-primary" type="button" disabled={!result.previous} onClick={() => loadPage(page - 1)}>Previous</button>
          <span>Page {page}</span>
          <button className="btn btn-outline-primary" type="button" disabled={!result.next} onClick={() => loadPage(page + 1)}>Next</button>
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
      {window.location.hostname === 'peaceloving-preview.onrender.com' && <SavedReferrals />}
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
