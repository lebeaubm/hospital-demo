import { useState } from 'react'
import { api } from '../api/client'
import PageHero from '../components/PageHero'

export default function Referral() {
  const [status, setStatus] = useState('idle')

  async function submitCallback(event) {
    event.preventDefault()
    const form = event.currentTarget
    const fields = Object.fromEntries(new FormData(form))
    if (!fields.work_phone.trim() && !fields.work_email.trim()) {
      setStatus('contact-required')
      return
    }
    setStatus('saving')
    try {
      await api.post('/api/office-callbacks/', fields)
      form.reset()
      setStatus('saved')
    } catch {
      setStatus('error')
    }
  }

  return (
    <div className="public-page">
      <PageHero
        eyebrow="Home health referrals"
        title="Refer a patient"
        description="For healthcare providers, discharge planners, patients, and families arranging home health care."
      />

      <section className="contact-call-card page-section col-lg-7 mx-auto" aria-labelledby="referral-call-title">
        <h2 id="referral-call-title">Patients and families</h2>
        <a className="btn btn-primary mb-3" href="tel:9516213600">Call Intake at (951) 621-3600</a>
        <p>Our office can discuss care needs, service availability, and how to send referral documents.</p>
      </section>

      <section className="contact-message-panel page-section col-lg-7 mx-auto" aria-labelledby="callback-title">
        <h2 id="callback-title">Request an office callback</h2>
        <p id="callback-help">For referring offices with general questions about the referral process. Enter your office contact information only. Please call intake to discuss a specific patient.</p>
        <form onSubmit={submitCallback} onChange={() => setStatus('idle')} aria-describedby="callback-help">
          <fieldset disabled={status === 'saving'}>
            <div className="row g-3">
              <div className="col-md-6">
                <label className="form-label" htmlFor="contact_name">Office contact name</label>
                <input className="form-control" id="contact_name" name="contact_name" type="text" maxLength={100} required />
              </div>
              <div className="col-md-6">
                <label className="form-label" htmlFor="practice">Practice or organization</label>
                <input className="form-control" id="practice" name="practice" type="text" maxLength={120} required />
              </div>
              <div className="col-md-6">
                <label className="form-label" htmlFor="work_phone">Work phone</label>
                <input className="form-control" id="work_phone" name="work_phone" type="tel" maxLength={30} />
              </div>
              <div className="col-md-6">
                <label className="form-label" htmlFor="work_email">Work email</label>
                <input className="form-control" id="work_email" name="work_email" type="email" maxLength={254} />
              </div>
            </div>
            <p className="form-text">Enter a work phone number, a work email address, or both.</p>
            <label className="form-label" htmlFor="callback_time">Best time to call (optional)</label>
            <select className="form-select mb-3" id="callback_time" name="callback_time" defaultValue="">
              <option value="">No preference</option>
              <option>Morning</option>
              <option>Afternoon</option>
            </select>
            <button className="btn btn-primary" type="submit">
              {status === 'saving' ? 'Sending…' : 'Request callback'}
            </button>
          </fieldset>
          {status === 'saved' && <p className="alert alert-success mt-3" role="status">Your office callback request was received.</p>}
          {status === 'contact-required' && <p className="alert alert-danger mt-3" role="alert">Enter a work phone number or work email.</p>}
          {status === 'error' && <p className="alert alert-danger mt-3" role="alert">Could not send the request. Check your contact details or call intake.</p>}
        </form>
      </section>
    </div>
  )
}
