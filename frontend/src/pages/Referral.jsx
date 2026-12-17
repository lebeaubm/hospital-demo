import { useState } from 'react'
import { Link } from 'react-router-dom'
import PageHero from '../components/PageHero'
import { acceptedCoverage } from '../data/siteContent'

const referralServices = [
  'Skilled nursing',
  'Physical, occupational, or speech therapy',
  'Home health aide',
  'Help choosing a service',
]

export default function Referral() {
  const [completed, setCompleted] = useState(false)

  function handleSubmit(event) {
    event.preventDefault()
    event.currentTarget.reset()
    setCompleted(true)
  }

  return (
    <div className="public-page">
      <PageHero
        eyebrow="Home health referrals"
        title="Refer a patient"
        description="Tell us what care the patient needs and who our intake team can contact."
      >
        <Link className="btn btn-outline-primary" to="/doctors#doctor-resources">Doctor resources</Link>
      </PageHero>

      <section className="contact-message-panel page-section col-lg-9 mx-auto" aria-labelledby="referral-form-title">
        <h2 id="referral-form-title">Referral form</h2>
        <p className="small" id="referral-preview-notice">
          Preview only. Use made-up information. This form does not save or send referrals.
        </p>
        {completed && (
          <div className="alert alert-success" role="status">
            Test referral complete. No information was saved or sent.
          </div>
        )}

        <form onSubmit={handleSubmit} onChange={() => setCompleted(false)} aria-describedby="referral-preview-notice" autoComplete="off">
          <fieldset>
            <legend className="h5 mb-3">Patient and care needs</legend>
            <div className="row g-3">
              <div className="col-md-6">
                <label className="form-label" htmlFor="referral-patient-name">Patient full name</label>
                <input className="form-control" id="referral-patient-name" maxLength={100} required />
              </div>
              <div className="col-md-6">
                <label className="form-label" htmlFor="referral-patient-zip">Patient ZIP code</label>
                <input className="form-control" id="referral-patient-zip" inputMode="numeric" pattern="[0-9]{5}" maxLength={5} required />
              </div>
              <div className="col-md-6">
                <label className="form-label" htmlFor="referral-service">Service requested</label>
                <select className="form-select" id="referral-service" defaultValue="" required>
                  <option value="" disabled>Select a service</option>
                  {referralServices.map(service => <option key={service}>{service}</option>)}
                </select>
              </div>
              <div className="col-md-6">
                <label className="form-label" htmlFor="referral-coverage">Insurance or payment</label>
                <select className="form-select" id="referral-coverage" defaultValue="" required>
                  <option value="" disabled>Select coverage</option>
                  {acceptedCoverage.map(coverage => <option key={coverage}>{coverage}</option>)}
                  <option>Other or unsure</option>
                </select>
              </div>
            </div>
          </fieldset>

          <fieldset className="border-top mt-4 pt-4">
            <legend className="h5 mb-3">Referring contact</legend>
            <div className="row g-3">
              <div className="col-md-6">
                <label className="form-label" htmlFor="referral-contact-name">Your full name</label>
                <input className="form-control" id="referral-contact-name" maxLength={100} required />
              </div>
              <div className="col-md-6">
                <label className="form-label" htmlFor="referral-organization">Organization (optional)</label>
                <input className="form-control" id="referral-organization" maxLength={100} />
              </div>
              <div className="col-md-6">
                <label className="form-label" htmlFor="referral-email">Your email</label>
                <input className="form-control" id="referral-email" type="email" maxLength={254} required />
              </div>
              <div className="col-md-6">
                <label className="form-label" htmlFor="referral-phone">Your phone (optional)</label>
                <input className="form-control" id="referral-phone" type="tel" maxLength={30} />
              </div>
            </div>
          </fieldset>

          <button type="submit" className="btn btn-primary mt-4">Submit test referral</button>
        </form>
      </section>
    </div>
  )
}
