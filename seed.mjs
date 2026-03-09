/**
 * REFCAMP — Full Database Seed Script
 * Populates all entities via the live API at http://localhost:3001
 * Run with: node seed.mjs
 */

const BASE = 'http://localhost:3001'

async function post(path, body, token) {
    const res = await fetch(`${BASE}${path}`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify(body),
    })
    if (!res.ok) {
        const err = await res.text()
        console.error(`❌ POST ${path} failed [${res.status}]:`, err)
        return null
    }
    return res.json()
}

async function get(path, token) {
    const res = await fetch(`${BASE}${path}`, {
        headers: { Authorization: `Bearer ${token}` },
    })
    return res.json()
}

async function seed() {
    console.log('\n🌱 REFCAMP Seed Script Starting...\n')

    // ── 1. Register Representative ────────────────────────────────────────────
    console.log('1️⃣  Registering Representative...')
    const repRes = await post('/auth/register', {
        name: 'Sami', surname: 'Mansour', cin: '12345678',
        password: 'password123', role: 'representative',
    })
    const repToken = repRes?.access_token
    if (!repToken) { console.error('Cannot proceed — rep registration failed'); return }
    console.log('   ✅ Representative: Sami Mansour (CIN: 12345678 / pass: password123)')

    // ── 2. Create Associations ─────────────────────────────────────────────────
    console.log('\n2️⃣  Creating Associations...')
    const assoc1 = await post('/associations', {
        name: 'UNHCR Tunisia', headquarters: 'Tunis', domain: 'Medical & Legal', zone: 'North Camp',
    }, repToken)
    const assoc2 = await post('/associations', {
        name: 'Croissant-Rouge Tunisien', headquarters: 'Sfax', domain: 'Food & Nutrition', zone: 'South Camp',
    }, repToken)
    console.log('   ✅ UNHCR Tunisia (ID:', assoc1?._id, ')')
    console.log('   ✅ Croissant-Rouge Tunisien (ID:', assoc2?._id, ')')

    // ── 3. Register Workers ────────────────────────────────────────────────────
    console.log('\n3️⃣  Registering Workers...')
    const w1 = await post('/auth/register', {
        name: 'Khaled', surname: 'Trabelsi', cin: '22222222',
        password: 'password123', role: 'worker',
    })
    const w2 = await post('/auth/register', {
        name: 'Fatma', surname: 'Bouzid', cin: '33333333',
        password: 'password123', role: 'worker',
    })
    console.log('   ✅ Khaled Trabelsi (CIN: 22222222 / pass: password123)')
    console.log('   ✅ Fatma Bouzid    (CIN: 33333333 / pass: password123)')

    // ── 4. Register Volunteers (linked to associations) ────────────────────────
    console.log('\n4️⃣  Registering Volunteers...')
    const v1 = await post('/auth/register', {
        name: 'Amira', surname: 'Chabbi', cin: '44444444',
        password: 'password123', role: 'volunteer',
        nationality: 'Tunisian', age: 28, métier: 'Nurse',
        association: assoc1?._id,
    })
    const v2 = await post('/auth/register', {
        name: 'Youssef', surname: 'Limam', cin: '55555555',
        password: 'password123', role: 'volunteer',
        nationality: 'Somali', age: 32, métier: 'Translator',
        association: assoc1?._id,
    })
    const v3 = await post('/auth/register', {
        name: 'Nour', surname: 'Hamdi', cin: '66666666',
        password: 'password123', role: 'volunteer',
        nationality: 'Tunisian', age: 24, métier: 'Social Worker',
        association: assoc2?._id,
    })
    const v4 = await post('/auth/register', {
        name: 'Malek', surname: 'Karoui', cin: '77777777',
        password: 'password123', role: 'volunteer',
        nationality: 'Algerian', age: 30, métier: 'Logistics Coordinator',
        association: assoc2?._id,
    })
    console.log('   ✅ Amira Chabbi    (CIN: 44444444 — Nurse, UNHCR)')
    console.log('   ✅ Youssef Limam   (CIN: 55555555 — Translator, UNHCR)')
    console.log('   ✅ Nour Hamdi      (CIN: 66666666 — Social Worker, CRT)')
    console.log('   ✅ Malek Karoui    (CIN: 77777777 — Logistics, CRT)')

    // ── 5. Create Services ─────────────────────────────────────────────────────
    console.log('\n5️⃣  Creating Services...')
    const svc1 = await post('/services', { name: 'Primary Healthcare Unit', type: 'Healthcare' }, repToken)
    const svc2 = await post('/services', { name: 'Daily Food Distribution', type: 'Nutrition' }, repToken)
    const svc3 = await post('/services', { name: 'Legal Aid & Documentation', type: 'Legal' }, repToken)
    console.log('   ✅ Primary Healthcare Unit')
    console.log('   ✅ Daily Food Distribution')
    console.log('   ✅ Legal Aid & Documentation')

    // ── 6. Create Tents ────────────────────────────────────────────────────────
    console.log('\n6️⃣  Creating Tents...')
    const tent1 = await post('/tents', {
        number: 'T-01', capacity: 8, worker: w1?.user?._id,
    }, repToken)
    const tent2 = await post('/tents', {
        number: 'T-02', capacity: 6, worker: w1?.user?._id,
    }, repToken)
    const tent3 = await post('/tents', {
        number: 'T-03', capacity: 10, worker: w2?.user?._id,
    }, repToken)
    console.log('   ✅ Tent T-01 (cap: 8, worker: Khaled)')
    console.log('   ✅ Tent T-02 (cap: 6, worker: Khaled)')
    console.log('   ✅ Tent T-03 (cap: 10, worker: Fatma)')

    // ── 7. Create Teams ────────────────────────────────────────────────────────
    console.log('\n7️⃣  Creating Teams...')
    const team1 = await post('/teams', {
        number: 'Alpha', worker: w1?.user?._id, service: svc1?._id,
        volunteers: [v1?.user?._id, v2?.user?._id],
    }, repToken)
    const team2 = await post('/teams', {
        number: 'Beta', worker: w2?.user?._id, service: svc2?._id,
        volunteers: [v3?.user?._id, v4?.user?._id],
    }, repToken)
    const team3 = await post('/teams', {
        number: 'Gamma', worker: w1?.user?._id, service: svc3?._id,
        volunteers: [v1?.user?._id],
    }, repToken)
    console.log('   ✅ Team Alpha → Khaled + [Amira, Youssef] → Healthcare')
    console.log('   ✅ Team Beta  → Fatma  + [Nour, Malek]    → Nutrition')
    console.log('   ✅ Team Gamma → Khaled + [Amira]           → Legal Aid')

    // ── 8. Create Refugees ─────────────────────────────────────────────────────
    console.log('\n8️⃣  Creating Refugees...')
    const refs = [
        { name: 'Ibrahim', surname: 'Diallo', age: 35, nationality: 'Guinean', tent: tent1?._id, status: 'STABLE' },
        { name: 'Fatou', surname: 'Touré', age: 28, nationality: 'Malian', tent: tent1?._id, status: 'NEED_MEDS' },
        { name: 'Moussa', surname: 'Konaté', age: 42, nationality: 'Congolese', tent: tent1?._id, status: 'CRITICAL' },
        { name: 'Aminata', surname: 'Coulibaly', age: 19, nationality: 'Ivorian', tent: tent2?._id, status: 'STABLE' },
        { name: 'Suleiman', surname: 'Hassan', age: 31, nationality: 'Sudanese', tent: tent2?._id, status: 'RECOVERING' },
        { name: 'Mariam', surname: 'Ba', age: 25, nationality: 'Senegalese', tent: tent3?._id, status: 'STABLE' },
        { name: 'Omar', surname: 'Diop', age: 38, nationality: 'Somali', tent: tent3?._id, status: 'NEED_MEDS' },
        { name: 'Hawa', surname: 'Traoré', age: 22, nationality: 'Burkinabe', tent: tent3?._id, status: 'STABLE' },
    ]
    const createdRefs = []
    for (const r of refs) {
        const res = await post('/refugees', r, repToken)
        createdRefs.push(res)
        console.log(`   ✅ ${r.name} ${r.surname} (${r.nationality}, ${r.status}) → Tent ${r.tent === tent1?._id ? 'T-01' : r.tent === tent2?._id ? 'T-02' : 'T-03'}`)
    }

    // ── 9. Create Needs ────────────────────────────────────────────────────────
    console.log('\n9️⃣  Creating Needs...')
    const needs = [
        { nomBesoin: 'Insulin medication', typeBesoin: 'Medical', gravity: 5, refugee: createdRefs[0]?._id, feasibility: true },
        { nomBesoin: 'Winter blankets', typeBesoin: 'Clothing', gravity: 3, refugee: createdRefs[1]?._id, feasibility: true },
        { nomBesoin: 'Trauma counselling', typeBesoin: 'Psychological', gravity: 4, refugee: createdRefs[2]?._id, feasibility: false },
        { nomBesoin: 'Residency documents', typeBesoin: 'Legal', gravity: 4, refugee: createdRefs[3]?._id, feasibility: true },
        { nomBesoin: 'Baby formula', typeBesoin: 'Food', gravity: 5, refugee: createdRefs[4]?._id, feasibility: true },
    ]
    for (const n of needs) {
        await post('/needs', n, repToken)
        console.log(`   ✅ ${n.nomBesoin} (severity: ${n.gravity}/5, ${n.feasibility ? 'feasible' : 'blocked'})`)
    }

    // ── 10. Create Resources ───────────────────────────────────────────────────
    console.log('\n🔟  Creating Resources...')
    const resources = [
        { resourceId: 'RES-001', type: 'Medicine', quantity: 500, location: 'Medical Warehouse A', isDonation: true },
        { resourceId: 'RES-002', type: 'Food', quantity: 2000, location: 'Storage Block B', isDonation: false },
        { resourceId: 'RES-003', type: 'Clothing', quantity: 800, location: 'Zone 3 Depot', isDonation: true },
        { resourceId: 'RES-004', type: 'Water', quantity: 10000, location: 'Water Station Central', isDonation: false },
        { resourceId: 'RES-005', type: 'Shelter', quantity: 15, location: 'Equipment Yard', isDonation: true },
    ]
    for (const r of resources) {
        await post('/resources', r, repToken)
        console.log(`   ✅ ${r.resourceId} — ${r.type} (qty: ${r.quantity}, ${r.isDonation ? 'Donation' : 'Procurement'})`)
    }

    // ── Summary ────────────────────────────────────────────────────────────────
    console.log('\n✅ SEED COMPLETE!\n')
    console.log('═══════════════════════════════════════════════')
    console.log('📋 Test Accounts (all passwords: password123)')
    console.log('═══════════════════════════════════════════════')
    console.log('Role            | Name           | CIN')
    console.log('----------------|----------------|----------')
    console.log('Representative  | Sami Mansour   | 12345678')
    console.log('Worker          | Khaled Trabelsi| 22222222')
    console.log('Worker          | Fatma Bouzid   | 33333333')
    console.log('Volunteer       | Amira Chabbi   | 44444444')
    console.log('Volunteer       | Youssef Limam  | 55555555')
    console.log('Volunteer       | Nour Hamdi     | 66666666')
    console.log('Volunteer       | Malek Karoui   | 77777777')
    console.log('═══════════════════════════════════════════════\n')
    console.log('🌐 Open http://localhost:5173 to test')
}

seed().catch(console.error)
