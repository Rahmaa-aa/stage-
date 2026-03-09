import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { Building2, Plus, Pencil, Trash2, Users } from 'lucide-react'
import { getAssociations, createAssociation, updateAssociation, deleteAssociation } from '../../api/associations.api'
import type { Association } from '../../types/entities'
import { PageHeader, Modal, ConfirmModal, Button, FormField, Input, Spinner, EmptyState, Avatar } from '../../components/ui'

const empty = { name: '', headquarters: '', domain: '', zone: '' }

export default function AssociationsPage() {
    const qc = useQueryClient()
    const [showAdd, setShowAdd] = useState(false)
    const [editTarget, setEditTarget] = useState<Association | null>(null)
    const [deleteTarget, setDeleteTarget] = useState<string | null>(null)
    const [form, setForm] = useState(empty)
    const f = (field: string) => (e: React.ChangeEvent<HTMLInputElement>) => setForm(p => ({ ...p, [field]: e.target.value }))

    const { data: associations = [], isLoading } = useQuery({ queryKey: ['associations'], queryFn: getAssociations })
    const inv = () => qc.invalidateQueries({ queryKey: ['associations'] })
    const createMut = useMutation({ mutationFn: createAssociation, onSuccess: () => { inv(); setShowAdd(false); setForm(empty) } })
    const updateMut = useMutation({ mutationFn: ({ id, data }: any) => updateAssociation(id, data), onSuccess: () => { inv(); setEditTarget(null) } })
    const deleteMut = useMutation({ mutationFn: deleteAssociation, onSuccess: inv })

    const openEdit = (a: Association) => { setEditTarget(a); setForm({ name: a.name, headquarters: a.headquarters, domain: a.domain, zone: a.zone }) }

    const formJSX = (onSubmit: () => void, loading: boolean, onCancel: () => void) => (
        <form onSubmit={(e) => { e.preventDefault(); onSubmit() }} className="space-y-4">
            <FormField label="Name"><Input placeholder="e.g. UNHCR Tunisia" value={form.name} onChange={f('name')} required /></FormField>
            <FormField label="Headquarters"><Input placeholder="City / Address" value={form.headquarters} onChange={f('headquarters')} required /></FormField>
            <FormField label="Domain of Action"><Input placeholder="e.g. Medical, Education, Food" value={form.domain} onChange={f('domain')} required /></FormField>
            <FormField label="Zone of Activity"><Input placeholder="e.g. North zone, Tent block A" value={form.zone} onChange={f('zone')} required /></FormField>
            <div className="flex justify-end gap-3 pt-2">
                <Button variant="ghost" type="button" onClick={onCancel}>Cancel</Button>
                <Button variant="primary" type="submit" disabled={loading}>Save</Button>
            </div>
        </form>
    )

    return (
        <div>
            <PageHeader title="Associations" subtitle="Manage NGOs and associations operating in the camp"
                action={<Button variant="primary" onClick={() => { setShowAdd(true); setForm(empty) }}><Plus size={14} /> Add Association</Button>} />

            {isLoading ? <Spinner /> : associations.length === 0 ? (
                <EmptyState icon={<Building2 size={22} />} title="No associations yet" description="Add the first association operating in the camp" />
            ) : (
                <div className="space-y-4">
                    {associations.map((a) => (
                        <div key={a._id} className="bg-white rounded-2xl border overflow-hidden" style={{ borderColor: 'var(--color-border)' }}>
                            {/* Header row */}
                            <div className="flex items-start justify-between px-5 py-4 border-b" style={{ borderColor: 'var(--color-border)' }}>
                                <div className="flex-1">
                                    <h3 className="font-bold text-sm" style={{ color: 'var(--color-text)' }}>{a.name}</h3>
                                    <p className="text-xs mt-0.5" style={{ color: 'var(--color-muted)' }}>{a.headquarters}</p>
                                    <div className="flex gap-2 mt-2">
                                        <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold"
                                            style={{ background: 'var(--color-primary-light)', color: 'var(--color-primary)' }}>
                                            {a.domain}
                                        </span>
                                        <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-stone-100 text-stone-600">
                                            {a.zone}
                                        </span>
                                    </div>
                                </div>
                                <div className="flex items-center gap-1 ml-4">
                                    <button onClick={() => openEdit(a)} className="p-1.5 rounded-lg hover:bg-stone-100"><Pencil size={13} style={{ color: 'var(--color-primary)' }} /></button>
                                    <button onClick={() => setDeleteTarget(a._id)} className="p-1.5 rounded-lg hover:bg-red-50"><Trash2 size={13} style={{ color: 'var(--color-danger)' }} /></button>
                                </div>
                            </div>

                            {/* Volunteers section — per spec: "associations encadrent et regroupent des volontaires" */}
                            <div className="px-5 py-3">
                                <div className="flex items-center gap-2 mb-3">
                                    <Users size={12} style={{ color: 'var(--color-muted)' }} />
                                    <p className="text-[10px] font-bold uppercase tracking-widest" style={{ color: 'var(--color-muted)' }}>
                                        Volunteers ({a.volunteers?.length ?? 0})
                                    </p>
                                </div>
                                {(!a.volunteers || a.volunteers.length === 0) ? (
                                    <p className="text-xs py-1" style={{ color: 'var(--color-muted)' }}>
                                        No volunteers have joined this association yet.
                                    </p>
                                ) : (
                                    <div className="flex flex-wrap gap-2">
                                        {a.volunteers.map(v => (
                                            <div key={v._id} className="flex items-center gap-1.5 px-2 py-1 rounded-lg text-xs"
                                                style={{ background: '#fafaf9', border: '1px solid var(--color-border)' }}>
                                                <Avatar name={v.name} surname={v.surname} />
                                                <span style={{ color: 'var(--color-text)' }}>{v.name} {v.surname}</span>
                                                {v.métier && <span style={{ color: 'var(--color-muted)' }}>· {v.métier}</span>}
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>
                        </div>
                    ))}
                </div>
            )}

            <Modal open={showAdd} onClose={() => setShowAdd(false)} title="Add Association">
                {formJSX(() => createMut.mutate(form), createMut.isPending, () => setShowAdd(false))}
            </Modal>
            <Modal open={!!editTarget} onClose={() => setEditTarget(null)} title="Edit Association">
                {formJSX(() => editTarget && updateMut.mutate({ id: editTarget._id, data: form }), updateMut.isPending, () => setEditTarget(null))}
            </Modal>
            <ConfirmModal open={!!deleteTarget} onClose={() => setDeleteTarget(null)}
                onConfirm={() => deleteTarget && deleteMut.mutate(deleteTarget)}
                title="Delete Association" message="This will permanently remove the association." />
        </div>
    )
}
