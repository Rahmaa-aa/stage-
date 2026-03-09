import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { useMutation, useQuery } from '@tanstack/react-query'
import { UserPlus, Briefcase, Home, Heart } from 'lucide-react'
import { register } from '../../api/auth.api'
import { getAssociations } from '../../api/associations.api'
import type { UserRole } from '../../types/entities'
import { Input, Button, Alert, FormField, Select } from '../../components/ui'
import { cn } from '../../components/ui'

const roles: { value: UserRole; label: string; icon: React.ReactNode; desc: string }[] = [
    { value: 'representative', label: 'Representative', icon: <Briefcase size={18} />, desc: 'Camp manager' },
    { value: 'worker', label: 'Worker', icon: <Home size={18} />, desc: 'Tent supervisor' },
    { value: 'volunteer', label: 'Volunteer', icon: <Heart size={18} />, desc: 'Aid volunteer' },
]

const nationalities = ['Tunisian', 'Somali', 'Sudanese', 'Nigerian', 'Congolese', 'Eritrean', 'Malian', 'Syrian', 'Moroccan', 'Algerian', 'Other']

const emptyForm = {
    name: '', surname: '', cin: '', password: '', role: 'volunteer' as UserRole,
    // volunteer extras
    nationality: '', age: 18, métier: '', association: '',
}

export default function SignupPage() {
    const navigate = useNavigate()
    const [form, setForm] = useState(emptyForm)

    // Fetch associations for volunteer dropdown — no auth required on GET /associations
    const { data: associations = [] } = useQuery({
        queryKey: ['associations-public'],
        queryFn: getAssociations,
    })

    const { mutate, isPending, error } = useMutation({
        mutationFn: () => register(form),
        onSuccess: () => navigate('/login'),
    })

    const set = (field: string) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
        setForm((f) => ({ ...f, [field]: e.target.value }))

    return (
        <div className="min-h-screen flex items-center justify-center p-6" style={{ background: 'var(--color-bg)' }}>
            <div className="w-full max-w-md">

                <div className="text-center mb-8">
                    <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl shadow-lg mb-5"
                        style={{ background: 'var(--color-primary)' }}>
                        <UserPlus size={24} className="text-white" />
                    </div>
                    <h1 className="text-2xl font-bold tracking-tight" style={{ color: 'var(--color-text)' }}>Create Account</h1>
                    <p className="text-sm mt-1" style={{ color: 'var(--color-muted)' }}>Join the Refugee Camp Management System</p>
                </div>

                <div className="bg-white rounded-2xl shadow-sm p-8" style={{ border: '1px solid var(--color-border)' }}>
                    <form onSubmit={(e) => { e.preventDefault(); mutate() }} className="space-y-5">

                        {/* Name row */}
                        <div className="grid grid-cols-2 gap-4">
                            <FormField label="First Name">
                                <Input placeholder="Mohamed" value={form.name} onChange={set('name')} required />
                            </FormField>
                            <FormField label="Last Name">
                                <Input placeholder="Ali" value={form.surname} onChange={set('surname')} required />
                            </FormField>
                        </div>

                        <FormField label="CIN (Identity Number)">
                            <Input placeholder="8-digit CIN" value={form.cin} onChange={set('cin')} required />
                        </FormField>

                        <FormField label="Password">
                            <Input type="password" placeholder="Choose a password" value={form.password} onChange={set('password')} required />
                        </FormField>

                        {/* Role selector */}
                        <div>
                            <p className="text-[10px] font-bold uppercase tracking-widest mb-2" style={{ color: 'var(--color-muted)' }}>Your Role</p>
                            <div className="grid grid-cols-3 gap-2">
                                {roles.map((r) => (
                                    <button key={r.value} type="button"
                                        onClick={() => setForm((f) => ({ ...f, role: r.value }))}
                                        className={cn('flex flex-col items-center gap-1.5 py-3 rounded-xl text-xs font-semibold transition-all border cursor-pointer')}
                                        style={{
                                            borderColor: form.role === r.value ? 'var(--color-primary)' : 'var(--color-border)',
                                            background: form.role === r.value ? 'var(--color-primary-light)' : 'white',
                                            color: form.role === r.value ? 'var(--color-primary)' : 'var(--color-muted)',
                                        }}>
                                        {r.icon}
                                        <span>{r.label}</span>
                                    </button>
                                ))}
                            </div>
                        </div>

                        {/* ── Volunteer-only extra fields ── */}
                        {form.role === 'volunteer' && (
                            <div className="space-y-4 pt-2 border-t" style={{ borderColor: 'var(--color-border)' }}>
                                <p className="text-[10px] font-bold uppercase tracking-widest pt-1" style={{ color: 'var(--color-muted)' }}>
                                    Volunteer Details
                                </p>

                                {/* Association dropdown */}
                                <FormField label="Association">
                                    <Select
                                        value={form.association}
                                        onChange={e => setForm(f => ({ ...f, association: e.target.value }))}
                                        required>
                                        <option value="">— Select your Association —</option>
                                        {associations.length === 0 && (
                                            <option disabled>No associations yet (ask your representative)</option>
                                        )}
                                        {associations.map(a => (
                                            <option key={a._id} value={a._id}>{a.name} — {a.domain}</option>
                                        ))}
                                    </Select>
                                </FormField>

                                <div className="grid grid-cols-2 gap-4">
                                    <FormField label="Nationality">
                                        <Select value={form.nationality} onChange={e => setForm(f => ({ ...f, nationality: e.target.value }))} required>
                                            <option value="">— Select —</option>
                                            {nationalities.map(n => <option key={n}>{n}</option>)}
                                        </Select>
                                    </FormField>
                                    <FormField label="Age">
                                        <Input
                                            type="number"
                                            min={16}
                                            max={80}
                                            value={form.age}
                                            onChange={e => setForm(f => ({ ...f, age: +e.target.value }))}
                                            required
                                        />
                                    </FormField>
                                </div>

                                <FormField label="Profession (Métier)">
                                    <Input
                                        placeholder="e.g. Nurse, Translator, Engineer"
                                        value={form.métier}
                                        onChange={set('métier')}
                                        required
                                    />
                                </FormField>
                            </div>
                        )}

                        {error && <Alert type="error" message="Registration failed. Please check your details and try again." />}

                        <Button type="submit" variant="primary" disabled={isPending} className="w-full justify-center">
                            {isPending ? 'Creating account…' : <><UserPlus size={14} /> Create Account</>}
                        </Button>
                    </form>

                    <div className="mt-5 pt-5 text-center" style={{ borderTop: '1px solid var(--color-border)' }}>
                        <p className="text-xs" style={{ color: 'var(--color-muted)' }}>
                            Already have an account?{' '}
                            <Link to="/login" className="font-semibold" style={{ color: 'var(--color-primary)' }}>Sign in</Link>
                        </p>
                    </div>
                </div>
            </div>
        </div>
    )
}
