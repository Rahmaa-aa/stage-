import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { Zap, PlusCircle } from 'lucide-react'
import { getTeams } from '../../api/teams.api'
import { useAuthStore } from '../../store/auth.store'
import { PageHeader, Avatar, Modal, Button, FormField, Input, Select, Textarea, Spinner, EmptyState } from '../../components/ui'

const activityTypes = ['Food Distribution', 'Medical Assistance', 'Clothing Distribution', 'Education Session', 'Legal Aid', 'Sanitation', 'Other']

export default function MyTeamPage() {
    const user = useAuthStore((s) => s.user)
    const [logOpen, setLogOpen] = useState(false)
    const [submitted, setSubmitted] = useState(false)
    const [activity, setActivity] = useState({ type: 'Food Distribution', description: '', count: 0 })

    const { data: teams = [], isLoading } = useQuery({ queryKey: ['teams'], queryFn: getTeams })

    const myTeam = teams.find((t) =>
        t.volunteers?.some((v) => v._id === user?._id)
    )

    if (isLoading) return <Spinner />

    if (!myTeam) return (
        <div>
            <PageHeader title="My Team" subtitle="Your volunteer team" />
            <EmptyState icon={<Zap size={24} />} title="Not assigned to a team" description="Contact your representative to be added to a team." />
        </div>
    )

    const service = typeof myTeam.service === 'object' ? myTeam.service : null

    return (
        <div>
            <PageHeader title="My Team" subtitle={`Team ${myTeam.number} — Volunteer Dashboard`}
                action={<Button variant="primary" onClick={() => setLogOpen(true)}><PlusCircle size={14} /> Log Activity</Button>} />

            {/* Team banner */}
            <div className="rounded-2xl p-6 mb-6" style={{ background: 'linear-gradient(135deg, var(--color-primary), var(--color-primary-dark))', color: 'white' }}>
                <div className="flex items-start justify-between">
                    <div>
                        <p className="text-white/70 text-xs font-semibold uppercase tracking-widest mb-1">Your Team</p>
                        <h2 className="text-2xl font-bold">Team {myTeam.number}</h2>
                        {service && <p className="mt-1 text-white/80 text-sm">{service.name} · {service.type}</p>}
                    </div>
                    <div className="text-right">
                        <p className="text-white/70 text-xs">Members</p>
                        <p className="text-2xl font-bold">{myTeam.volunteers?.length ?? 0}</p>
                    </div>
                </div>
            </div>

            {/* Members */}
            <div className="bg-white rounded-2xl border p-6" style={{ borderColor: 'var(--color-border)' }}>
                <p className="text-[10px] font-bold uppercase tracking-widest mb-4" style={{ color: 'var(--color-muted)' }}>Team Members</p>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                    {myTeam.volunteers?.map((v) => (
                        <div key={v._id} className="flex items-center gap-3 p-3 rounded-xl"
                            style={{ background: v._id === user?._id ? 'var(--color-primary-light)' : '#fafaf9', border: `1px solid ${v._id === user?._id ? 'var(--color-primary)' : 'var(--color-border)'}` }}>
                            <Avatar name={v.name} surname={v.surname} size="md" />
                            <div>
                                <p className="text-sm font-semibold" style={{ color: 'var(--color-text)' }}>{v.name} {v.surname}</p>
                                <p className="text-xs" style={{ color: v._id === user?._id ? 'var(--color-primary)' : 'var(--color-muted)' }}>
                                    {v._id === user?._id ? 'You' : 'Volunteer'}
                                </p>
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            {/* Log Activity Modal */}
            <Modal open={logOpen} onClose={() => setLogOpen(false)} title="Log Activity">
                {submitted ? (
                    <div className="text-center py-4">
                        <div className="w-12 h-12 rounded-full flex items-center justify-center mx-auto mb-3" style={{ background: '#f0fdfa', color: '#0d9488' }}>✓</div>
                        <p className="font-semibold text-sm">Activity logged!</p>
                        <Button variant="ghost" className="mt-4" onClick={() => { setLogOpen(false); setSubmitted(false) }}>Close</Button>
                    </div>
                ) : (
                    <form onSubmit={(e) => { e.preventDefault(); setSubmitted(true) }} className="space-y-4">
                        <FormField label="Activity Type">
                            <Select value={activity.type} onChange={e => setActivity(p => ({ ...p, type: e.target.value }))}>
                                {activityTypes.map(t => <option key={t}>{t}</option>)}
                            </Select>
                        </FormField>
                        <FormField label="Beneficiaries Count">
                            <Input type="number" min={0} value={activity.count} onChange={e => setActivity(p => ({ ...p, count: +e.target.value }))} />
                        </FormField>
                        <FormField label="Description">
                            <Textarea rows={3} placeholder="Describe what was done…" value={activity.description} onChange={e => setActivity(p => ({ ...p, description: e.target.value }))} required />
                        </FormField>
                        <div className="flex justify-end gap-3 pt-2">
                            <Button variant="ghost" type="button" onClick={() => setLogOpen(false)}>Cancel</Button>
                            <Button variant="primary" type="submit">Log Activity</Button>
                        </div>
                    </form>
                )}
            </Modal>
        </div>
    )
}
