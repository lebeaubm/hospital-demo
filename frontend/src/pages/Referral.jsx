import { useRef, useState } from 'react'
import PageHero from '../components/PageHero'
import { acceptedCoverage } from '../data/siteContent'

const previewApi = 'https://peaceloving-preview-api.onrender.com/api/preview/referrals/'

const referralServices = [
  'Skilled nursing',
  'Physical, occupational, or speech therapy',
  'Home health aide',
  'Not sure',
]

export default function Referral() {
  const [savedId, setSavedId] = useState('')
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)
  const pending = useRef(null)

  async function handleSubmit(event) {
    event.preventDefault()
    const form = event.currentTarget
    const choices = Object.fromEntries(new FormData(form))
    pending.current ??= crypto.randomUUID()
    setSaving(true)
    setError('')
    setSavedId('')

    try {
      const response = await fetch(previewApi, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...choices, submission_id: pending.current }),
        signal: AbortSignal.timeout(45000),
      })
      if (!response.ok) throw new Error('Save failed')
      const receipt = await response.json()
      setSavedId(receipt.id)
      form.reset()
      pending.current = null
    } catch {
      setError('The preview could not confirm the save. Please try again.')
    } finally {
      setSaving(false)
    }
  }

  function handleChange() {
    pending.current = null
    setSavedId('')
    setError('')
  }

  return (
    <div className="public-page">
      <PageHero
        eyebrow="Home health referrals"
        title="Refer a patient"
        description="Tell us what care the patient needs and who our intake team can contact."
      />

      <section className="contact-message-panel page-section col-lg-9 mx-auto" aria-labelledby="referral-form-title">
        <h2 id="referral-form-title">Referral form</h2>
        <p className="small" id="referral-preview-notice">
          Preview only. The sample information below is fictional. Pick the referral details to save a test record.
        </p>
        <p>Questions? <a href="tel:9516213600">Call intake at (951) 621-3600</a>.</p>
        {savedId && (
          <div className="alert alert-success" role="status">
            Test referral saved. Confirmation ID: {savedId}
          </div>
        )}

        {error && <p className="alert alert-danger" role="alert">{error}</p>}
        <form onSubmit={handleSubmit} onChange={handleChange} aria-describedby="referral-preview-notice" autoComplete="off">
          <fieldset disabled={saving}>
            <legend className="h5 mb-3">Patient information</legend>
            <div className="row g-3">
              <div className="col-md-6">
                <label className="form-label" htmlFor="referral-patient-first">Patient first name</label>
                <input className="form-control" id="referral-patient-first" maxLength={100} defaultValue="Taylor" readOnly />
              </div>
              <div className="col-md-6">
                <label className="form-label" htmlFor="referral-patient-last">Patient last name</label>
                <input className="form-control" id="referral-patient-last" maxLength={100} defaultValue="Sample" readOnly />
              </div>
              <div className="col-md-6">
                <label className="form-label" htmlFor="referral-patient-dob">Patient date of birth (optional)</label>
                <input className="form-control" id="referral-patient-dob" type="date" defaultValue="1980-01-01" readOnly />
              </div>
              <div className="col-md-6">
                <label className="form-label" htmlFor="referral-patient-phone">Patient callback number</label>
                <input className="form-control" id="referral-patient-phone" type="tel" maxLength={30} defaultValue="951-555-0100" readOnly />
              </div>
              <div className="col-md-6">
                <label className="form-label" htmlFor="referral-patient-zip">Patient ZIP code</label>
                <input className="form-control" id="referral-patient-zip" inputMode="numeric" pattern="[0-9]{5}" maxLength={5} defaultValue="92882" readOnly />
              </div>
              <div className="col-md-6">
                <label className="form-label" htmlFor="referral-service">Service requested</label>
                <select className="form-select" id="referral-service" name="service" defaultValue="" required>
                  <option value="" disabled>Select a service</option>
                  {referralServices.map(service => <option key={service}>{service}</option>)}
                </select>
              </div>
              <div className="col-md-6">
                <label className="form-label" htmlFor="referral-coverage">Insurance or payment</label>
                <select className="form-select" id="referral-coverage" name="coverage" defaultValue="" required>
                  <option value="" disabled>Select coverage</option>
                  {acceptedCoverage.map(coverage => <option key={coverage}>{coverage}</option>)}
                  <option>Other</option>
                  <option>Not sure</option>
                </select>
              </div>
            </div>
          </fieldset>

          <fieldset disabled={saving} className="border-top mt-4 pt-4">
            <legend className="h5 mb-3">Referring contact</legend>
            <div className="row g-3">
              <div className="col-md-6">
                <label className="form-label" htmlFor="referral-contact-first">Your first name</label>
                <input className="form-control" id="referral-contact-first" maxLength={100} defaultValue="Jordan" readOnly />
              </div>
              <div className="col-md-6">
                <label className="form-label" htmlFor="referral-contact-last">Your last name</label>
                <input className="form-control" id="referral-contact-last" maxLength={100} defaultValue="Example" readOnly />
              </div>
              <div className="col-md-6">
                <label className="form-label" htmlFor="referral-role">Your relationship to the patient</label>
                <select className="form-select" id="referral-role" name="role" defaultValue="" required>
                  <option value="" disabled>Select your role</option>
                  <option>Self</option>
                  <option>Family member or caregiver</option>
                  <option>Healthcare provider or office staff</option>
                  <option>Other</option>
                </select>
              </div>
              <div className="col-md-6">
                <label className="form-label" htmlFor="referral-organization">Organization (optional)</label>
                <input className="form-control" id="referral-organization" maxLength={100} defaultValue="Example Clinic" readOnly />
              </div>
              <div className="col-md-6">
                <label className="form-label" htmlFor="referral-email">Your email</label>
                <input className="form-control" id="referral-email" type="email" maxLength={254} defaultValue="referrals@example.invalid" readOnly />
              </div>
              <div className="col-md-6">
                <label className="form-label" htmlFor="referral-phone">Your phone</label>
                <input className="form-control" id="referral-phone" type="tel" maxLength={30} defaultValue="951-555-0101" readOnly />
              </div>
              <div className="col-12">
                <label className="form-label" htmlFor="referral-reason">Reason for referral (optional)</label>
                <textarea className="form-control" id="referral-reason" rows={3} maxLength={500} defaultValue="Sample request for home health services." readOnly />
              </div>
            </div>
          </fieldset>

          <button type="submit" className="btn btn-primary mt-4" disabled={saving}>
            {saving ? 'Saving…' : 'Submit test referral'}
          </button>
        </form>
      </section>
    </div>
  )
}
