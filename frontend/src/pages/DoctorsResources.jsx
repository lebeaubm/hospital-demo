import PageHero from '../components/PageHero'

export default function DoctorsResources() {
  return (
    <div className="public-page">
      <PageHero eyebrow="Staff resources" title="Doctors" />
      <section className="page-section contact-call-card" aria-labelledby="f2f-title">
        <h2 id="f2f-title">Face-to-face encounter template</h2>
        <p>Use the office’s approved system for completed forms.</p>
        <a className="btn btn-primary" href="/doctors/f2f/">Download the blank F2F template</a>
      </section>
      <section className="page-section contact-call-card" aria-labelledby="office-callbacks-title">
        <h2 id="office-callbacks-title">Office callback requests</h2>
        <a className="btn btn-outline-primary" href="/staff/office-callbacks/">View callback requests</a>
      </section>
    </div>
  )
}
