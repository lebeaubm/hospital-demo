import { useLayoutEffect, useRef } from 'react'

export default function WebsiteAccount() {
  const page = useRef(null)

  useLayoutEffect(() => {
    // Keep Django’s CSRF fields, validation, and native form submissions intact.
    const fragment = document.getElementById('website-account-content')
    if (fragment instanceof HTMLTemplateElement) {
      page.current.replaceChildren(fragment.content.cloneNode(true))
    }
  }, [])

  return <div className="auth-page" ref={page} />
}
