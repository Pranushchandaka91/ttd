import { auth } from '@/api/endpoints'
import type { Session } from '@/api/types'
import { UserError } from './user-error'

const USE_MOCKS = (import.meta.env.DEV || import.meta.env.MODE === 'prototype') && import.meta.env.VITE_USE_MOCKS === 'true'

function supported(): boolean {
  return typeof window.PublicKeyCredential === 'function'
    && typeof PublicKeyCredential.parseRequestOptionsFromJSON === 'function'
    && typeof navigator.credentials?.get === 'function'
}

/**
 * Politician sign-in with a passkey. The server's options are standard WebAuthn JSON, so the browser's
 * own parse/toJSON helpers are used and no extra library is needed. The mock server cannot sign anything,
 * so with mocks on the browser prompt is skipped.
 */
export async function signInWithPasskey(): Promise<Session> {
  const options = await auth.passkeyOptions()
  if (USE_MOCKS) return auth.passkeyVerify({ mock: true })
  if (!supported()) throw new UserError('This phone cannot use a passkey here. Update the browser, or ask the office for help.', 'Could not sign in')
  let credential: PublicKeyCredential | null
  try {
    const publicKey = PublicKeyCredential.parseRequestOptionsFromJSON(options as unknown as PublicKeyCredentialRequestOptionsJSON)
    credential = (await navigator.credentials.get({ publicKey })) as PublicKeyCredential | null
  } catch (e) {
    // Cancelling the fingerprint prompt, or letting it time out, both arrive as NotAllowedError.
    if (e instanceof DOMException && e.name === 'NotAllowedError') throw new UserError('Sign-in was cancelled or timed out. Try again.', 'Could not sign in')
    throw new UserError('Could not use the passkey. Try again, or ask the office for help.', 'Could not sign in')
  }
  if (!credential) throw new UserError('Sign-in was cancelled. Try again.', 'Could not sign in')
  return auth.passkeyVerify(credential.toJSON() as unknown as Record<string, unknown>)
}
