// Quick verification — logs in and checks all key endpoints
const BASE = 'http://localhost:3001'

async function get(path, token) {
    const r = await fetch(`${BASE}${path}`, { headers: { Authorization: `Bearer ${token}` } })
    return r.json()
}

const login = await fetch(`${BASE}/auth/login`, {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ cin: '12345678', password: 'password123' }),
})
const { access_token, user } = await login.json()
if (!access_token) { console.log('LOGIN FAILED — DB may be empty. Run seed.mjs first.'); process.exit(1) }
console.log(`\n✅ Logged in as: ${user.name} ${user.surname} (${user.role})\n`)

const checks = [
    ['/associations', 'Associations'],
    ['/tents', 'Tents'],
    ['/teams', 'Teams'],
    ['/refugees', 'Refugees'],
    ['/needs', 'Needs'],
    ['/resources', 'Resources'],
    ['/services', 'Services'],
]

for (const [path, label] of checks) {
    const data = await get(path, access_token)
    const count = Array.isArray(data) ? data.length : '?'
    const status = count > 0 ? '✅' : '⚠️ '
    console.log(`${status} ${label.padEnd(15)}: ${count} record(s)`)
}

// Check users by role
const users = await get('/users', access_token)
const workers = users.filter(u => u.role === 'worker')
const volunteers = users.filter(u => u.role === 'volunteer')
console.log(`\n👥 Users breakdown:`)
console.log(`   Workers:    ${workers.length}`)
console.log(`   Volunteers: ${volunteers.length} — ${volunteers.map(v => `${v.name} (${v.métier ?? 'no métier'})`).join(', ')}`)
