/**
 * Basic Dogecoin mainnet address check (Base58Check prefix D, A, or 9, 26-36 chars).
 * Designed to be paired with server-side address verification in production.
 */
export function validateDogecoinAddress(raw) {
  const trimmed = (raw || '').trim()
  if (!trimmed) return { valid: false, reason: 'Please enter a valid Dogecoin address.' }
  const dogePattern = /^[DA9][1-9A-HJ-NP-Za-km-z]{25,35}$/
  if (!dogePattern.test(trimmed)) {
    return { valid: false, reason: 'Please enter a valid Dogecoin address.' }
  }
  return { valid: true, address: trimmed }
}
