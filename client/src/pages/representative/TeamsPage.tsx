import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { Users, Plus, Pencil, Trash2, UserCheck } from 'lucide-react'
import { getTeams, createTeam, updateTeam, deleteTeam } from '../../api/teams.api'
import { getUsers } from '../../api/users.api'
import { getServices } from '../../api/services.api'
import type { Team } from '../../types/entities'
import { PageHeader, Modal, ConfirmModal, Button, FormField, Select, Spinner, EmptyState, Avatar } from '../../components/ui'

const empty = { number: '', worker: '', service: '', volunteers: [] as string[] }

export default function TeamsPage() {
    const qc = useQueryClient()
    const [showAdd, setShowAdd] = useState(false)
    const [editTarget, setEditTarget] = useState<Team | null>(null)
    const [deleteTarget, setDeleteTarget] = useState<string | null>(null)
    const [form, setForm] = useState(empty)

    const { data: teams = [], isLoading } = useQuery({ queryKey: ['teams'], queryFn: getTeams })
    const { data: workers = [] } = useQuery({ queryKey: ['workers'], queryFn: () => getUsers('worker') })
    const { data: volunteers = [] } = useQuery({ queryKey: ['volunteers'], queryFn: () => getUsers('volunteer') })
    const { data: services = [] } = useQuery({ queryKey: ['services'], queryFn: getServices })

    const inv = () => qc.invalidateQueries({ queryKey: ['teams'] })
    const createMut = useMutation({ mutationFn: createTeam, onSuccess: () => { inv(); setShowAdd(false); setForm(empty) } })
    const updateMut = useMutation({ mutationFn: ({ id, data }: any) => updateTeam(id, data), onSuccess: () => { inv(); setEditTarget(null) } })
    const deleteMut = useMutation({ mutationFn: deleteTeam, onSuccess: inv })

    const openEdit = (t: Team) => {
        setEditTarget(t)
        setForm({
            number: t.number,
            worker: typeof t.worker === 'object' ? t.worker?._id ?? '' : (t.worker ?? ''),
            service: typeof t.service === 'object' ? (t.service as any)?._id ?? '' : (t.service ?? ''),
            volunteers: (t.volunteers ?? []).map(v => typeof v === 'object' ? v._id : v),
        })
    }

    const toggleVolunteer = (id: string) => {
        setForm(p => ({
            ...p,
            volunteers: p.volunteers.includes(id)
                ? p.volunteers.filter(v => v !== id)
                : [...p.volunteers, id],
        }))
    }

    // Plain function (not nested component) — avoids focus-loss bug
    const formJSX = (onSubmit: () => void, loading: boolean, onCancel: () => void) => (
        <form onSubmit={(e) => { e.preventDefault(); onSubmit() }} className="space-y-4">

            {/* Team Number */}
            <FormField label="Team Number">
                <input
                    className="w-full px-3 py-2 rounded-lg border text-sm outline-none focus:ring-2"
                    style={{ borderColor: 'var(--color-border)', color: 'var(--color-text)' }}
                    placeholder="e.g. T-01"
                    value={form.number}
                    onChange={e => setForm(p => ({ ...p, number: e.target.value }))}
                    required
                />
            </FormField>

            {/* Worker (Team Leader) */}
            <FormField label="Team Leader (Worker)">
                <Select value={form.worker} onChange={e => setForm(p => ({ ...p, worker: e.target.value }))}>
                    <option value="">— Select Worker —</option>
                    {workers.map(w => <option key={w._id} value={w._id}>{w.name} {w.surname}</option>)}
                </Select>
            </FormField>

            {/* Service */}
            <FormField label="Service">
                <Select value={form.service} onChange={e => setForm(p => ({ ...p, service: e.target.value }))}>
                    <option value="">— Select Service —</option>
                    {services.map(s => <option key={s._id} value={s._id}>{s.name}</option>)}
                </Select>
            </FormField>

            {/* Volunteer multi-select — per spec: "un ou plusieurs volontaires" */}
            <FormField label={`Volunteers (${form.volunteers.length} selected)`}>
                {volunteers.length === 0 ? (
                    <p className="text-xs py-2" style={{ color: 'var(--color-muted)' }}>
                        No volunteers registered yet. Ask them to create an account as "Volunteer".
                    </p>
                ) : (
                    <div className="border rounded-xl overflow-hidden" style={{ borderColor: 'var(--color-border)' }}>
                        <div className="max-h-48 overflow-y-auto divide-y" style={{ divideColor: 'var(--color-border)' }}>
                            {volunteers.map(v => {
                                const selected = form.volunteers.includes(v._id)
                                return (
                                    <button
                                        key={v._id}
                                        type="button"
                                        onClick={() => toggleVolunteer(v._id)}
                                        className="w-full flex items-center gap-3 px-3 py-2.5 text-left transition-colors"
                                        style={{
                                            background: selected ? 'var(--color-primary-light)' : 'white',
                                        }}
                                    >
                                        {/* Checkbox indicator */}
                                        <div className="w-4 h-4 rounded flex-shrink-0 flex items-center justify-center border transition-all"
                                            style={{
                                                background: selected ? 'var(--color-primary)' : 'white',
                                                borderColor: selected ? 'var(--color-primary)' : 'var(--color-border)',
                                            }}>
                                            {selected && <span className="text-white text-[10px] font-bold">✓</span>}
                                        </div>
                                        <Avatar name={v.name} surname={v.surname} />
                                        <div className="flex-1 min-w-0">
                                            <p className="text-sm font-medium truncate" style={{ color: 'var(--color-text)' }}>
                                                {v.name} {v.surname}
                                            </p>
                                            {(v as any).métier && (
                                                <p className="text-xs truncate" style={{ color: 'var(--color-muted)' }}>
                                                    {(v as any).métier}
                                                </p>
                                            )}
                                        </div>
                                        {selected && (
                                            <UserCheck size={14} style={{ color: 'var(--color-primary)', flexShrink: 0 }} />
                                        )}
                                    </button>
                                )
                            })}
                        </div>
                        {/* Selected count summary */}
                        {form.volunteers.length > 0 && (
                            <div className="px-3 py-2 text-xs font-semibold border-t"
                                style={{ background: 'var(--color-primary-light)', color: 'var(--color-primary)', borderColor: 'var(--color-border)' }}>
                                {form.volunteers.length} volunteer{form.volunteers.length !== 1 ? 's' : ''} will be added to this team
                            </div>
                        )}
                    </div>
                )}
            </FormField>

            <div className="flex justify-end gap-3 pt-2">
                <Button variant="ghost" type="button" onClick={onCancel}>Cancel</Button>
                <Button variant="primary" type="submit" disabled={loading}>Save Team</Button>
            </div>
        </form>
    )

    return (
        <div>
            <PageHeader title="Teams" subtitle="Manage volunteer teams and their assignments"
                action={<Button variant="primary" onClick={() => { setShowAdd(true); setForm(empty) }}><Plus size={14} /> Add Team</Button>} />

            <div className="bg-white rounded-2xl border overflow-hidden" style={{ borderColor: 'var(--color-border)' }}>
                {isLoading ? <Spinner /> : teams.length === 0 ? (
                    <EmptyState icon={<Users size={22} />} title="No teams yet" description="Create the first team and assign a worker and volunteers" />
                ) : (
                    <table className="w-full text-sm">
                        <thead>
                            <tr style={{ background: '#fafaf9', borderBottom: '1px solid var(--color-border)' }}>
                                {['Team', 'Leader (Worker)', 'Members', 'Service', 'Actions'].map(h => (
                                    <th key={h} className="text-left px-5 py-3 text-[10px] font-bold uppercase tracking-wider" style={{ color: 'var(--color-muted)' }}>{h}</th>
                                ))}
                            </tr>
                        </thead>
                        <tbody>
                            {teams.map((t) => {
                                const memberCount = (t.volunteers?.length ?? 0) + (t.worker ? 1 : 0)
                                return (
                                    <tr key={t._id} className="border-b hover:bg-stone-50" style={{ borderColor: 'var(--color-border)' }}>
                                        <td className="px-5 py-3.5 font-bold" style={{ color: 'var(--color-text)' }}>Team {t.number}</td>
                                        <td className="px-5 py-3.5">
                                            {t.worker && typeof t.worker === 'object' ? (
                                                <div className="flex items-center gap-2">
                                                    <Avatar name={t.worker.name} surname={t.worker.surname} />
                                                    <span className="text-sm" style={{ color: 'var(--color-text)' }}>{t.worker.name} {t.worker.surname}</span>
                                                </div>
                                            ) : <span style={{ color: 'var(--color-muted)' }}>—</span>}
                                        </td>
                                        <td className="px-5 py-3.5">
                                            <div className="flex items-center gap-2">
                                                <span className="px-2.5 py-1 rounded-full text-xs font-bold"
                                                    style={{ background: '#f0fdfa', color: '#0d9488' }}>
                                                    {memberCount} member{memberCount !== 1 ? 's' : ''}
                                                </span>
                                                {/* Show volunteer avatars as a preview */}
                                                {(t.volunteers?.length ?? 0) > 0 && (
                                                    <div className="flex -space-x-1">
                                                        {t.volunteers?.slice(0, 3).map(v => (
                                                            <div key={v._id} title={`${v.name} ${v.surname}`}>
                                                                <Avatar name={v.name} surname={v.surname} />
                                                            </div>
                                                        ))}
                                                        {(t.volunteers?.length ?? 0) > 3 && (
                                                            <span className="text-xs ml-1.5" style={{ color: 'var(--color-muted)' }}>
                                                                +{(t.volunteers?.length ?? 0) - 3}
                                                            </span>
                                                        )}
                                                    </div>
                                                )}
                                            </div>
                                        </td>
                                        <td className="px-5 py-3.5">
                                            {t.service
                                                ? <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold"
                                                    style={{ background: 'var(--color-primary-light)', color: 'var(--color-primary)' }}>
                                                    {typeof t.service === 'object' ? t.service.name : t.service}
                                                </span>
                                                : <span style={{ color: 'var(--color-muted)' }}>—</span>}
                                        </td>
                                        <td className="px-5 py-3.5">
                                            <div className="flex gap-1">
                                                <button onClick={() => openEdit(t)} className="p-1.5 rounded-lg hover:bg-stone-100"><Pencil size={13} style={{ color: 'var(--color-primary)' }} /></button>
                                                <button onClick={() => setDeleteTarget(t._id)} className="p-1.5 rounded-lg hover:bg-red-50"><Trash2 size={13} style={{ color: 'var(--color-danger)' }} /></button>
                                            </div>
                                        </td>
                                    </tr>
                                )
                            })}
                        </tbody>
                    </table>
                )}
            </div>

            <Modal open={showAdd} onClose={() => setShowAdd(false)} title="Create Team">
                {formJSX(() => createMut.mutate(form), createMut.isPending, () => setShowAdd(false))}
            </Modal>
            <Modal open={!!editTarget} onClose={() => setEditTarget(null)} title="Edit Team">
                {formJSX(
                    () => editTarget && updateMut.mutate({ id: editTarget._id, data: form }),
                    updateMut.isPending,
                    () => setEditTarget(null)
                )}
            </Modal>
            <ConfirmModal open={!!deleteTarget} onClose={() => setDeleteTarget(null)}
                onConfirm={() => deleteTarget && deleteMut.mutate(deleteTarget)}
                title="Delete Team" message="This will permanently disband the team." />
        </div>
    )
}
