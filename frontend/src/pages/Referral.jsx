import PageHero from '../components/PageHero'

export default function Referral() {
  return (
    <div className="public-page">
      <PageHero
        eyebrow="Home health referrals"
        title="Refer a patient"
        description="For healthcare providers, discharge planners, patients, and families arranging home health care."
      />

      <div className="contact-layout page-section">
        <section className="contact-call-card" aria-labelledby="referral-call-title">
          <h2 id="referral-call-title">Call to start a referral</h2>
          <a className="contact-phone" href="tel:9516213600">(951) 621-3600</a>
          <p>Our office can discuss care needs, service availability, and how to send referral documents.</p>
        </section>

        <section className="contact-message-panel" aria-labelledby="referral-download-title">
          <h2 id="referral-download-title">Face-to-face (F2F) encounter form</h2>
          <p>Download the blank, fillable template. Call the office for instructions on sending the completed form.</p>
          <a
            className="btn btn-outline-primary"
            href="/forms/home-health-f2f-encounter-template.pdf"
            download="Home Health Services F2F Encounter Template.pdf"
          >
            Download F2F encounter template (PDF)
          </a>
        </section>
      </div>
    </div>
  )
}
