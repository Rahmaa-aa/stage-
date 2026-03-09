import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { useMutation } from '@tanstack/react-query'
import { Shield, IdCard, Lock, ArrowRight } from 'lucide-react'
import { login } from '../../api/auth.api'
import { useAuthStore } from '../../store/auth.store'
import { Input, Button, Alert, FormField } from '../../components/ui'

export default function LoginPage() {
    const navigate = useNavigate()
    const setAuth = useAuthStore((s) => s.setAuth)
    const [cin, setCin] = useState('')
    const [password, setPassword] = useState('')

    const { mutate, isPending, error } = useMutation({
        mutationFn: () => login({ cin, password }),
        onSuccess: (data) => {
            setAuth(data.user, data.access_token)
            const role = data.user.role
            if (role === 'representative') navigate('/overview')
            else if (role === 'worker') navigate('/tent')
            else navigate('/my-team')
        },
    })

    return (
        <div className="min-h-screen flex items-center justify-center p-6" style={{ background: 'var(--color-bg)' }}>
            <div className="w-full max-w-sm">

                {/* Logo */}
                <div className="text-center mb-8">
                    <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl shadow-lg mb-5"
                        style={{ background: 'var(--color-primary)' }}>
                        <Shield size={24} className="text-white" />
                    </div>
                    <h1 className="text-2xl font-bold tracking-tight" style={{ color: 'var(--color-text)' }}>Welcome back</h1>
                    <p className="text-sm mt-1" style={{ color: 'var(--color-muted)' }}>Refugee Camp Management System</p>
                </div>

                {/* Card */}
                <div className="bg-white rounded-2xl shadow-sm p-8" style={{ border: '1px solid var(--color-border)' }}>
                    <form onSubmit={(e) => { e.preventDefault(); mutate() }} className="space-y-5">
                        <FormField label="Identity Number (CIN)">
                            <div className="relative">
                                <IdCard size={14} className="absolute left-3 top-1/2 -translate-y-1/2"
                                    style={{ color: 'var(--color-muted)' }} />
                                <Input className="pl-9" placeholder="Enter your CIN" value={cin}
                                    onChange={(e) => setCin(e.target.value)} required />
                            </div>
                        </FormField>

                        <FormField label="Password">
                            <div className="relative">
                                <Lock size={14} className="absolute left-3 top-1/2 -translate-y-1/2"
                                    style={{ color: 'var(--color-muted)' }} />
                                <Input className="pl-9" type="password" placeholder="Enter your password"
                                    value={password} onChange={(e) => setPassword(e.target.value)} required />
                            </div>
                        </FormField>

                        {error && <Alert type="error" message="Invalid credentials. Check your CIN and password." />}

                        <Button type="submit" variant="primary" disabled={isPending} className="w-full justify-center">
                            {isPending ? 'Signing in…' : <><ArrowRight size={14} /> Sign In</>}
                        </Button>
                    </form>

                    <div className="mt-6 pt-5 text-center" style={{ borderTop: '1px solid var(--color-border)' }}>
                        <p className="text-xs" style={{ color: 'var(--color-muted)' }}>
                            Don't have an account?{' '}
                            <Link to="/signup" className="font-semibold" style={{ color: 'var(--color-primary)' }}>
                                Create one
                            </Link>
                        </p>
                    </div>
                </div>

                <p className="text-center mt-6 text-[10px] uppercase tracking-widest" style={{ color: 'var(--color-muted)' }}>
                    Ministry of Social Affairs · Tunisia
                </p>
            </div>
        </div>
    )
}
