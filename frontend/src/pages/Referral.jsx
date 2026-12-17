import PageHero from '../components/PageHero'

export default function Referral() {
  return (
    <div className="public-page">
      <PageHero
        eyebrow="Home health referrals"
        title="Refer a patient"
        description="For healthcare providers, discharge planners, patients, and families arranging home health care."
      />

      <section className="contact-call-card page-section col-lg-7 mx-auto" aria-labelledby="referral-call-title">
        <h2 id="referral-call-title">Call to start a referral</h2>
        <a className="contact-phone" href="tel:9516213600">(951) 621-3600</a>
        <p>Our office can discuss care needs, service availability, and how to send referral documents.</p>
      </section>
    </div>
  )
}
