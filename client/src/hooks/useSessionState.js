import { useEffect, useState } from 'react'

// Like useState for a string, but kept in sessionStorage: it survives a page
// refresh yet disappears when the browser tab is closed. Used for the API key,
// which should never be written to longer-lived storage.
export function useSessionState(key, initialValue = '') {
  const [value, setValue] = useState(() => {
    try {
      return sessionStorage.getItem(key) ?? initialValue
    } catch {
      return initialValue
    }
  })

  useEffect(() => {
    try {
      if (value) sessionStorage.setItem(key, value)
      else sessionStorage.removeItem(key)
    } catch {
      // storage unavailable - keep working in memory
    }
  }, [key, value])

  return [value, setValue]
}
