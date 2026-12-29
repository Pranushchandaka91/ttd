import { HttpResponse } from 'msw'
import type { ErrorCode, Role } from '@/api/types'
import { getDb, save } from './db'

export const ok = (data: unknown = null, status = 200) => HttpResponse.json({ ok: true, data }, { status })

export const fail = (code: ErrorCode, message: string, status: number, details?: Record<string, unknown>) =>
  HttpResponse.json({ ok: false, error: { code, message, details } }, { status })

export const invalid = (message: string) => fail('VALIDATION_ERROR', message, 400)
export const notFound = (what = 'Record') => fail('NOT_FOUND', `${what} not found.`, 404)

/** Mirrors the server's role check. Returns the role, or the 401/403 response to send back. */
export function need(roles: Role[]): Role | Response {
  const role = getDb().session.role
  if (!role) return fail('UNAUTHENTICATED', 'Sign in to continue.', 401)
  if (!roles.includes(role)) return fail('FORBIDDEN', 'You are not allowed to do this.', 403)
  return role
}

export function paged<T>(items: T[], url: string) {
  const sp = new URL(url).searchParams
  const page = Math.max(1, Number(sp.get('page') ?? 1))
  const pageSize = Math.min(100, Math.max(1, Number(sp.get('pageSize') ?? 25)))
  return { items: items.slice((page - 1) * pageSize, page * pageSize), page, pageSize, total: items.length }
}

/** Run a mutation, then persist the mock database. */
export function commit<T>(fn: () => T): T {
  const out = fn()
  save()
  return out
}

/** A tiny valid PDF so the print flow works before the real letter PDF (V6) exists. */
export function samplePdf(lines: string[]): Uint8Array {
  const esc = (s: string) => s.replace(/[\\()]/g, (c) => `\\${c}`)
  const text = lines.map((l, i) => `BT /F1 12 Tf 50 ${780 - i * 18} Td (${esc(l)}) Tj ET`).join('\n')
  const objs = [
    '<< /Type /Catalog /Pages 2 0 R >>',
    '<< /Type /Pages /Kids [3 0 R] /Count 1 >>',
    '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Contents 4 0 R /Resources << /Font << /F1 5 0 R >> >> >>',
    `<< /Length ${text.length} >>\nstream\n${text}\nendstream`,
    '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>',
  ]
  let out = '%PDF-1.4\n'
  const offsets: number[] = []
  objs.forEach((o, i) => {
    offsets.push(out.length)
    out += `${i + 1} 0 obj\n${o}\nendobj\n`
  })
  const xref = out.length
  out += `xref\n0 ${objs.length + 1}\n0000000000 65535 f \n`
  offsets.forEach((o) => { out += `${String(o).padStart(10, '0')} 00000 n \n` })
  out += `trailer\n<< /Size ${objs.length + 1} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF`
  return new TextEncoder().encode(out)
}
