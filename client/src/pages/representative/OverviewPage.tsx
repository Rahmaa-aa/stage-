import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { Users, Home, UserCheck, Package, Plus, Pencil, Trash2 } from 'lucide-react'
import { getRefugees, createRefugee, updateRefugee, deleteRefugee } from '../../api/refugees.api'
import { getTents } from '../../api/tents.api'
import { getUsers } from '../../api/users.api'
import { getResources } from '../../api/resources.api'
import type { Refugee, HealthStatus } from '../../types/entities'
import {
    StatCard, PageHeader, StatusBadge, Avatar, OccupancyBar, Modal, ConfirmModal,
    Button, FormField, Input, Select, Spinner, EmptyState
} from '../../components/ui'

const healthStatuses: HealthStatus[] = ['STABLE', 'CRITICAL', 'NEED_MEDS', 'RECOVERING']
const nationalities = ['Somali', 'Sudanese', 'Nigerian', 'Congolese', 'Eritrean', 'Malian', 'Syrian', 'Other']

const emptyRefugee = { name: '', surname: '', age: 18, nationality: 'Somali', status: 'STABLE' as HealthStatus, tent: '' }

export default function OverviewPage() {
    const qc = useQueryClient()
    const [tab, setTab] = useState<'refugees' | 'tents'>('refugees')
    const [showAdd, setShowAdd] = useState(false)
    const [editTarget, setEditTarget] = useState<Refugee | null>(null)
    const [deleteTarget, setDeleteTarget] = useState<string | null>(null)
    const [form, setForm] = useState(emptyRefugee)

    const { data: refugees = [], isLoading: rLoad } = useQuery({ queryKey: ['refugees'], queryFn: getRefugees })
    const { data: tents = [], isLoading: tLoad } = useQuery({ queryKey: ['tents'], queryFn: getTents })
    const { data: volunteers = [] } = useQuery({ queryKey: ['users', 'volunteer'], queryFn: () => getUsers('volunteer') })
    const { data: resources = [] } = useQuery({ queryKey: ['resources'], queryFn: getResources })

    const invalidate = () => qc.invalidateQueries({ queryKey: ['refugees'] })

    const createMut = useMutation({ mutationFn: createRefugee, onSuccess: () => { invalidate(); setShowAdd(false); setForm(emptyRefugee) } })
    const updateMut = useMutation({ mutationFn: ({ id, data }: any) => updateRefugee(id, data), onSuccess: () => { invalidate(); setEditTarget(null) } })
    const deleteMut = useMutation({ mutationFn: deleteRefugee, onSuccess: () => { invalidate() } })

    const openEdit = (r: Refugee) => { setEditTarget(r); setForm({ name: r.name, surname: r.surname, age: r.age, nationality: r.nationality, status: r.status, tent: typeof r.tent === 'object' ? r.tent?._id ?? '' : r.tent ?? '' }) }

    return (
        <div>
            <PageHeader title="Camp Overview" subtitle="Refugee Camp Management — Representative Dashboard"
                action={<Button variant="primary" onClick={() => { setShowAdd(true); setForm(emptyRefugee) }}><Plus size={14} /> Register Refugee</Button>} />

            {/* KPI Cards */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
                <StatCard label="Total Refugees" value={refugees.length} icon={<Users size={18} />} color="teal" />
                <StatCard label="Active Tents" value={tents.length} icon={<Home size={18} />} color="amber" />
                <StatCard label="Volunteers" value={volunteers.length} icon={<UserCheck size={18} />} color="purple" />
                <StatCard label="Resources" value={resources.length} icon={<Package size={18} />} color="orange" />
            </div>

            {/* Tabs */}
            <div className="bg-white rounded-2xl border overflow-hidden" style={{ borderColor: 'var(--color-border)' }}>
                <div className="flex border-b" style={{ borderColor: 'var(--color-border)' }}>
                    {(['refugees', 'tents'] as const).map((t) => (
                        <button key={t} onClick={() => setTab(t)}
                            className="flex items-center gap-2 px-6 py-3.5 text-sm font-semibold capitalize transition-all cursor-pointer"
                            style={{ borderBottom: tab === t ? '2px solid var(--color-primary)' : '2px solid transparent', color: tab === t ? 'var(--color-primary)' : 'var(--color-muted)' }}>
                            {t === 'refugees' ? <Users size={14} /> : <Home size={14} />}{t}
                        </button>
                    ))}
                </div>

                {/* Refugees Table */}
                {tab === 'refugees' && (
                    <div>
                        {rLoad ? <Spinner /> : refugees.length === 0 ? (
                            <EmptyState icon={<Users size={22} />} title="No refugees registered" description="Add your first refugee to get started" />
                        ) : (
                            <table className="w-full text-sm">
                                <thead>
                                    <tr style={{ background: '#fafaf9', borderBottom: '1px solid var(--color-border)' }}>
                                        {['Name', 'Age', 'Nationality', 'Health', 'Tent', 'Actions'].map(h => (
                                            <th key={h} className="text-left px-5 py-3 text-[10px] font-bold uppercase tracking-wider" style={{ color: 'var(--color-muted)' }}>{h}</th>
                                        ))}
                                    </tr>
                                </thead>
                                <tbody>
                                    {refugees.map((r) => (
                                        <tr key={r._id} className="border-b hover:bg-stone-50 transition-colors" style={{ borderColor: 'var(--color-border)' }}>
                                            <td className="px-5 py-3.5">
                                                <div className="flex items-center gap-3">
                                                    <Avatar name={r.name} surname={r.surname} />
                                                    <span className="font-semibold text-sm" style={{ color: 'var(--color-text)' }}>{r.name} {r.surname}</span>
                                                </div>
                                            </td>
                                            <td className="px-5 py-3.5 text-sm" style={{ color: 'var(--color-muted)' }}>{r.age}</td>
                                            <td className="px-5 py-3.5 text-sm" style={{ color: 'var(--color-primary)' }}>{r.nationality}</td>
                                            <td className="px-5 py-3.5"><StatusBadge status={r.status} /></td>
                                            <td className="px-5 py-3.5 text-sm font-mono" style={{ color: 'var(--color-muted)' }}>
                                                {typeof r.tent === 'object' ? r.tent?.number : r.tent ?? '—'}
                                            </td>
                                            <td className="px-5 py-3.5">
                                                <div className="flex gap-1">
                                                    <button onClick={() => openEdit(r)} className="p-1.5 rounded-lg hover:bg-stone-100 transition-colors" title="Edit">
                                                        <Pencil size={13} style={{ color: 'var(--color-primary)' }} />
                                                    </button>
                                                    <button onClick={() => setDeleteTarget(r._id)} className="p-1.5 rounded-lg hover:bg-red-50 transition-colors" title="Delete">
                                                        <Trash2 size={13} style={{ color: 'var(--color-danger)' }} />
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        )}
                    </div>
                )}

                {/* Tents Grid */}
                {tab === 'tents' && (
                    <div className="p-6">
                        {tLoad ? <Spinner /> : tents.length === 0 ? (
                            <EmptyState icon={<Home size={22} />} title="No tents registered" />
                        ) : (
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                                {tents.map((t) => {
                                    const occupied = refugees.filter(r => {
                                        const tentId = typeof r.tent === 'object' ? r.tent?._id : r.tent
                                        return tentId === t._id
                                    }).length
                                    return (
                                        <div key={t._id} className="rounded-xl p-4 border" style={{ borderColor: 'var(--color-border)' }}>
                                            <div className="flex justify-between items-start mb-3">
                                                <div>
                                                    <p className="font-bold text-sm" style={{ color: 'var(--color-text)' }}>Tent {t.number}</p>
                                                    <p className="text-xs mt-0.5" style={{ color: 'var(--color-muted)' }}>Capacity: {t.capacity}</p>
                                                </div>
                                                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold"
                                                    style={{ background: occupied >= t.capacity ? '#fee2e2' : '#f0fdfa', color: occupied >= t.capacity ? '#ef4444' : '#0d9488' }}>
                                                    {occupied >= t.capacity ? 'FULL' : 'AVAILABLE'}
                                                </span>
                                            </div>
                                            <OccupancyBar current={occupied} total={t.capacity} />
                                        </div>
                                    )
                                })}
                            </div>
                        )}
                    </div>
                )}
            </div>

            {/* Add Modal */}
            <Modal open={showAdd} onClose={() => setShowAdd(false)} title="Register Refugee">
                <form onSubmit={(e) => { e.preventDefault(); createMut.mutate(form) }} className="space-y-4">
                    <div className="grid grid-cols-2 gap-3">
                        <FormField label="First Name"><Input value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} required /></FormField>
                        <FormField label="Last Name"><Input value={form.surname} onChange={e => setForm(f => ({ ...f, surname: e.target.value }))} required /></FormField>
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                        <FormField label="Age"><Input type="number" value={form.age} onChange={e => setForm(f => ({ ...f, age: +e.target.value }))} /></FormField>
                        <FormField label="Health Status"><Select value={form.status} onChange={e => setForm(f => ({ ...f, status: e.target.value as HealthStatus }))}>{healthStatuses.map(s => <option key={s}>{s}</option>)}</Select></FormField>
                    </div>
                    <FormField label="Nationality"><Select value={form.nationality} onChange={e => setForm(f => ({ ...f, nationality: e.target.value }))}>{nationalities.map(n => <option key={n}>{n}</option>)}</Select></FormField>
                    <FormField label="Tent">
                        <Select value={form.tent} onChange={e => setForm(f => ({ ...f, tent: e.target.value }))}>
                            <option value="">— No Tent —</option>
                            {tents.map(t => <option key={t._id} value={t._id}>Tent {t.number}</option>)}
                        </Select>
                    </FormField>
                    <div className="flex justify-end gap-3 pt-2">
                        <Button variant="ghost" type="button" onClick={() => setShowAdd(false)}>Cancel</Button>
                        <Button variant="primary" type="submit" disabled={createMut.isPending}>Save</Button>
                    </div>
                </form>
            </Modal>

            {/* Edit Modal */}
            <Modal open={!!editTarget} onClose={() => setEditTarget(null)} title="Edit Refugee">
                <form onSubmit={(e) => { e.preventDefault(); if (editTarget) updateMut.mutate({ id: editTarget._id, data: form }) }} className="space-y-4">
                    <div className="grid grid-cols-2 gap-3">
                        <FormField label="First Name"><Input value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} /></FormField>
                        <FormField label="Last Name"><Input value={form.surname} onChange={e => setForm(f => ({ ...f, surname: e.target.value }))} /></FormField>
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                        <FormField label="Age"><Input type="number" value={form.age} onChange={e => setForm(f => ({ ...f, age: +e.target.value }))} /></FormField>
                        <FormField label="Health Status"><Select value={form.status} onChange={e => setForm(f => ({ ...f, status: e.target.value as HealthStatus }))}>{healthStatuses.map(s => <option key={s}>{s}</option>)}</Select></FormField>
                    </div>
                    <FormField label="Nationality"><Select value={form.nationality} onChange={e => setForm(f => ({ ...f, nationality: e.target.value }))}>{nationalities.map(n => <option key={n}>{n}</option>)}</Select></FormField>
                    <FormField label="Tent">
                        <Select value={form.tent} onChange={e => setForm(f => ({ ...f, tent: e.target.value }))}>
                            <option value="">— No Tent —</option>
                            {tents.map(t => <option key={t._id} value={t._id}>Tent {t.number}</option>)}
                        </Select>
                    </FormField>
                    <div className="flex justify-end gap-3 pt-2">
                        <Button variant="ghost" type="button" onClick={() => setEditTarget(null)}>Cancel</Button>
                        <Button variant="primary" type="submit" disabled={updateMut.isPending}>Update</Button>
                    </div>
                </form>
            </Modal>

            {/* Delete Confirm */}
            <ConfirmModal open={!!deleteTarget} onClose={() => setDeleteTarget(null)}
                onConfirm={() => deleteTarget && deleteMut.mutate(deleteTarget)}
                title="Delete Refugee" message="This cannot be undone. Are you sure?" />
        </div>
    )
}
