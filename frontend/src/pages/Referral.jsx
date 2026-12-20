import PageHero from '../components/PageHero'
import WebsiteContent from '../components/WebsiteContent'

export default function Referral({ showCallback }) {
  return (
    <div className="public-page">
      <PageHero
        eyebrow="Home health referrals"
        title="Refer a patient"
        description="For healthcare providers, discharge planners, patients, and families arranging home health care."
      />

      <section className="contact-call-card page-section col-lg-7 mx-auto" aria-labelledby="referral-call-title">
        <h2 id="referral-call-title">Call to start a referral</h2>
        <a className="btn btn-primary mb-3" href="tel:9516213600">Call Intake at (951) 621-3600</a>
        <p>Patients, families, and referring offices can call to discuss care needs, service availability, and how to send referral documents.</p>
      </section>
      {showCallback && <WebsiteContent />}
    </div>
  )
}
