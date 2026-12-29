import Ajv from 'ajv'
import addFormats from 'ajv-formats'
import { readFileSync } from 'node:fs'
import path from 'node:path'
import { parse } from 'yaml'
import { getDb } from './db'

// Validates what the MOCK returns against the schemas in contract/openapi.yaml, so the mock cannot drift.
const doc = parse(readFileSync(path.resolve(import.meta.dirname, '../../../contract/openapi.yaml'), 'utf8'))
const ajv = new Ajv({ strict: false, allErrors: true })
addFormats(ajv)
ajv.addFormat('password', true)
ajv.addFormat('binary', true)
ajv.addSchema({ components: doc.components }, 'contract')

const resolve = (node: { $ref?: string }) => {
  if (!node.$ref) return node
  const parts = node.$ref.replace('#/', '').split('/')
  return parts.reduce((acc: any, k) => acc[k], doc)
}

function validateAgainst(contractPath: string, method: string, status: number, body: unknown) {
  const res = resolve(doc.paths[contractPath][method].responses[String(status)])
  const schema = res.content['application/json'].schema
  const wrapped = JSON.parse(JSON.stringify(schema).replaceAll('"#/components', '"contract#/components'))
  const validate = ajv.compile(wrapped)
  const valid = validate(body)
  return { valid, errors: ajv.errorsText(validate.errors) }
}

async function call(method: string, url: string, body?: unknown) {
  const res = await fetch(`http://localhost:3000/api${url}`, {
    method, headers: { 'Content-Type': 'application/json' }, body: body ? JSON.stringify(body) : undefined,
  })
  return { status: res.status, json: await res.json() }
}

const as = (role: 'pa' | 'politician' | null) => { getDb().session.role = role }
const future = () => new Date(Date.now() + 10 * 86_400_000).toISOString().slice(0, 10)
const form = { category: 'party', personId: 'p1', cellNumber: '9000000000', darshanDate: future(), companions: 1, darshanType: 'vip_break' }

type Case = { name: string; role: 'pa' | 'politician'; method: string; url: string; contract: string; status: number; body?: unknown }
const cases: Case[] = [
  { name: 'me', role: 'pa', method: 'get', url: '/auth/me', contract: '/auth/me', status: 200 },
  { name: 'search by name', role: 'pa', method: 'post', url: '/people/search', contract: '/people/search', status: 200, body: { kind: 'name', query: 'alpha' } },
  { name: 'party list', role: 'pa', method: 'get', url: '/lists/party', contract: '/lists/{list}', status: 200 },
  { name: 'suggestions', role: 'politician', method: 'get', url: '/lists/party/suggestions', contract: '/lists/party/suggestions', status: 200 },
  { name: 'eligibility check', role: 'pa', method: 'post', url: '/requests/check', contract: '/requests/check', status: 200, body: form },
  { name: 'submit request', role: 'pa', method: 'post', url: '/requests', contract: '/requests', status: 201, body: { ...form, personId: 'p2' } },
  { name: 'queue', role: 'politician', method: 'get', url: '/requests/queue', contract: '/requests/queue', status: 200 },
  { name: 'one request', role: 'pa', method: 'get', url: '/requests/r1', contract: '/requests/{requestId}', status: 200 },
  { name: 'approve', role: 'politician', method: 'post', url: '/requests/r1/approve', contract: '/requests/{requestId}/approve', status: 200, body: {} },
  { name: 'reject', role: 'politician', method: 'post', url: '/requests/r4/reject', contract: '/requests/{requestId}/reject', status: 200, body: {} },
  { name: 'approve anyway', role: 'politician', method: 'post', url: '/requests/r2/approve-anyway', contract: '/requests/{requestId}/approve-anyway', status: 200, body: { reason: 'Known family friend' } },
  { name: 'letters', role: 'pa', method: 'get', url: '/letters', contract: '/letters', status: 200 },
  { name: 'priority list', role: 'pa', method: 'get', url: '/priority-list', contract: '/priority-list', status: 200 },
  { name: 'history', role: 'pa', method: 'get', url: '/history', contract: '/history', status: 200 },
  { name: 'audit log', role: 'politician', method: 'get', url: '/audit-log', contract: '/audit-log', status: 200 },
  { name: 'settings', role: 'politician', method: 'get', url: '/settings', contract: '/settings', status: 200 },
]

describe('mock API matches contract/openapi.yaml', () => {
  it.each(cases)('$name', async (c) => {
    as(c.role)
    const { status, json } = await call(c.method.toUpperCase(), c.url, c.body)
    expect(status).toBe(c.status)
    const { valid, errors } = validateAgainst(c.contract, c.method, c.status, json)
    expect(valid, errors).toBe(true)
  })

  it('returns the error envelope for 401, 403 and 409', async () => {
    as(null)
    let r = await call('GET', '/requests/queue')
    expect(r.status).toBe(401)
    expect(validateAgainst('/requests/queue', 'get', 401, r.json).valid).toBe(true)

    as('pa')
    r = await call('POST', '/requests/r1/approve', {})
    expect(r.status).toBe(403)
    expect(r.json.error.code).toBe('FORBIDDEN')

    as('politician')
    await call('POST', '/requests/r1/approve', {})
    r = await call('POST', '/requests/r1/approve', {})
    expect(r.status).toBe(409)
    expect(r.json.error.code).toBe('ALREADY_DECIDED')
  })

  it('the validator really rejects a response that breaks the contract', () => {
    const good = { ok: true, data: { weekStart: '2026-12-28', groups: [] } }
    expect(validateAgainst('/requests/queue', 'get', 200, good).valid).toBe(true)
    expect(validateAgainst('/requests/queue', 'get', 200, { ok: true, data: { groups: [] } }).valid).toBe(false)
    const leaky = { ok: true, data: { items: [{ id: 'p1', list: 'party', name: 'X', phone: '9', aadhaarMasked: '123456789012', status: 'confirmed' }], page: 1, pageSize: 25, total: 1 } }
    expect(validateAgainst('/lists/{list}', 'get', 200, leaky).valid).toBe(false)
  })

  it('never returns a full Aadhaar number in any response', async () => {
    as('politician')
    const urls = ['/lists/party', '/lists/friends-family', '/requests/queue', '/history', '/audit-log', '/letters']
    for (const u of urls) {
      const text = JSON.stringify((await call('GET', u)).json)
      expect(text, u).not.toMatch(/\d{12}/)
    }
  })
})
