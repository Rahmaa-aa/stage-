import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { Home, AlertTriangle } from 'lucide-react'
import { getTentsByWorker } from '../../api/tents.api'
import { getRefugeesByTent, updateRefugee } from '../../api/refugees.api'
import { useAuthStore } from '../../store/auth.store'
import type { HealthStatus } from '../../types/entities'
import { PageHeader, StatusBadge, Avatar, OccupancyBar, Modal, Button, FormField, Select, Textarea, Spinner, EmptyState } from '../../components/ui'

const healthStatuses: HealthStatus[] = ['STABLE', 'CRITICAL', 'NEED_MEDS', 'RECOVERING']
const issueTypes = ['Maintenance', 'Security', 'Medical', 'Supply', 'Conflict', 'Other']
const priorities = ['Low', 'Medium', 'High', 'Critical']

export default function TentDashboardPage() {
    const user = useAuthStore((s) => s.user)
    const qc = useQueryClient()
    const [issueOpen, setIssueOpen] = useState(false)
    const [issue, setIssue] = useState({ type: 'Maintenance', description: '', priority: 'Medium' })
    const [submitted, setSubmitted] = useState(false)

    const { data: tents = [], isLoading: tentLoad } = useQuery({
        queryKey: ['myTent', user?._id],
        queryFn: () => user?._id ? getTentsByWorker(user._id) : Promise.resolve([]),
        enabled: !!user?._id,
    })

    const myTent = tents[0] ?? null

    const { data: residents = [], isLoading: residentsLoad } = useQuery({
        queryKey: ['residents', myTent?._id],
        queryFn: () => myTent ? getRefugeesByTent(myTent._id) : Promise.resolve([]),
        enabled: !!myTent,
    })

    const updateMut = useMutation({
        mutationFn: ({ id, status }: { id: string; status: HealthStatus }) => updateRefugee(id, { status }),
        onSuccess: () => qc.invalidateQueries({ queryKey: ['residents'] }),
    })

    if (tentLoad) return <Spinner />

    if (!myTent) return (
        <div>
            <PageHeader title="My Tent" subtitle="Tent management dashboard" />
            <EmptyState icon={<Home size={24} />} title="No tent assigned" description="Contact your representative to get assigned to a tent." />
        </div>
    )

    return (
        <div>
            <PageHeader title={`Tent ${myTent.number}`} subtitle="Manage your assigned tent and residents"
                action={<Button variant="primary" onClick={() => setIssueOpen(true)}><AlertTriangle size={14} /> Report Issue</Button>} />

            {/* Tent info card */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
                <div className="md:col-span-1 bg-white rounded-2xl border p-5" style={{ borderColor: 'var(--color-border)' }}>
                    <p className="text-[10px] font-bold uppercase tracking-widest mb-4" style={{ color: 'var(--color-muted)' }}>Tent Info</p>
                    <p className="text-3xl font-bold mb-1" style={{ color: 'var(--color-primary)' }}>{myTent.number}</p>
                    <p className="text-sm mb-4" style={{ color: 'var(--color-muted)' }}>Capacity: {myTent.capacity} persons</p>
                    <OccupancyBar current={residents.length} total={myTent.capacity} />
                </div>

                <div className="md:col-span-2 bg-white rounded-2xl border p-5" style={{ borderColor: 'var(--color-border)' }}>
                    <p className="text-[10px] font-bold uppercase tracking-widest mb-4" style={{ color: 'var(--color-muted)' }}>Residents</p>
                    {residentsLoad ? <Spinner /> : residents.length === 0 ? (
                        <EmptyState icon={<Home size={18} />} title="No residents in this tent" />
                    ) : (
                        <div className="space-y-3">
                            {residents.map((r) => (
                                <div key={r._id} className="flex items-center justify-between py-2.5 px-3 rounded-xl hover:bg-stone-50 transition-colors"
                                    style={{ border: '1px solid var(--color-border)' }}>
                                    <div className="flex items-center gap-3">
                                        <Avatar name={r.name} surname={r.surname} size="md" />
                                        <div>
                                            <p className="font-semibold text-sm" style={{ color: 'var(--color-text)' }}>{r.name} {r.surname}</p>
                                            <p className="text-xs" style={{ color: 'var(--color-muted)' }}>{r.nationality} · {r.age} years</p>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-3">
                                        <StatusBadge status={r.status} />
                                        <select
                                            value={r.status}
                                            onChange={(e) => updateMut.mutate({ id: r._id, status: e.target.value as HealthStatus })}
                                            className="text-xs px-2 py-1.5 rounded-lg outline-none cursor-pointer"
                                            style={{ border: '1px solid var(--color-border)', color: 'var(--color-muted)' }}>
                                            {healthStatuses.map(s => <option key={s} value={s}>{s}</option>)}
                                        </select>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>

            {/* Report Issue Modal */}
            <Modal open={issueOpen} onClose={() => setIssueOpen(false)} title="Report an Issue">
                {submitted ? (
                    <div className="text-center py-4">
                        <div className="w-12 h-12 rounded-full flex items-center justify-center mx-auto mb-3" style={{ background: '#f0fdfa', color: '#0d9488' }}>✓</div>
                        <p className="font-semibold text-sm" style={{ color: 'var(--color-text)' }}>Issue reported successfully</p>
                        <p className="text-xs mt-1 mb-4" style={{ color: 'var(--color-muted)' }}>Your representative has been notified.</p>
                        <Button variant="ghost" onClick={() => { setIssueOpen(false); setSubmitted(false) }}>Close</Button>
                    </div>
                ) : (
                    <form onSubmit={(e) => { e.preventDefault(); setSubmitted(true) }} className="space-y-4">
                        <div className="grid grid-cols-2 gap-3">
                            <FormField label="Issue Type">
                                <Select value={issue.type} onChange={e => setIssue(p => ({ ...p, type: e.target.value }))}>
                                    {issueTypes.map(t => <option key={t}>{t}</option>)}
                                </Select>
                            </FormField>
                            <FormField label="Priority">
                                <div className="grid grid-cols-2 gap-1.5">
                                    {priorities.map(p => (
                                        <button key={p} type="button" onClick={() => setIssue(i => ({ ...i, priority: p }))}
                                            className="py-1.5 rounded-lg text-xs font-semibold border transition-all cursor-pointer"
                                            style={{ borderColor: issue.priority === p ? 'var(--color-primary)' : 'var(--color-border)', background: issue.priority === p ? 'var(--color-primary-light)' : 'white', color: issue.priority === p ? 'var(--color-primary)' : 'var(--color-muted)' }}>
                                            {p}
                                        </button>
                                    ))}
                                </div>
                            </FormField>
                        </div>
                        <FormField label="Description">
                            <Textarea rows={3} placeholder="Describe the issue in detail…" value={issue.description} onChange={e => setIssue(p => ({ ...p, description: e.target.value }))} required />
                        </FormField>
                        <div className="flex justify-end gap-3 pt-2">
                            <Button variant="ghost" type="button" onClick={() => setIssueOpen(false)}>Cancel</Button>
                            <Button variant="primary" type="submit">Submit Report</Button>
                        </div>
                    </form>
                )}
            </Modal>
        </div>
    )
}
