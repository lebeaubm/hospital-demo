import { useEffect, useRef, useState } from 'react'
import { api } from '../api/client'

export default function StaffF2FDownload() {
  const request = useRef(null)
  const [downloading, setDownloading] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => () => request.current?.abort(), [])

  async function downloadTemplate() {
    if (request.current) return

    const controller = new AbortController()
    request.current = controller
    setDownloading(true)
    setError('')

    try {
      const { data } = await api.get('/api/staff/forms/f2f/download/', {
        responseType: 'blob',
        signal: controller.signal,
        timeout: 90000,
      })
      if (controller.signal.aborted) return
      if (data.type !== 'application/pdf') throw new Error('F2F response was not a PDF')

      const url = URL.createObjectURL(data)
      const link = document.createElement('a')
      link.href = url
      link.download = 'Home Health Services F2F Encounter Template.pdf'
      document.body.appendChild(link)
      link.click()
      link.remove()
      URL.revokeObjectURL(url)
    } catch (requestError) {
      if (!controller.signal.aborted) {
        setError(requestError.response?.status === 403
          ? 'This download is available to staff accounts.'
          : 'Could not download the F2F form. Please try again.')
      }
    } finally {
      request.current = null
      if (!controller.signal.aborted) setDownloading(false)
    }
  }

  return (
    <section className="contact-message-panel mb-4" aria-labelledby="staff-f2f-title">
      <h2 id="staff-f2f-title">Doctor resources</h2>
      <p>Download the blank face-to-face (F2F) encounter form for home health referrals.</p>
      {error && <p className="text-danger" role="alert">{error}</p>}
      <button type="button" className="btn btn-outline-primary" onClick={downloadTemplate} disabled={downloading}>
        {downloading ? 'Downloading…' : 'Download F2F encounter form (PDF)'}
      </button>
    </section>
  )
}
