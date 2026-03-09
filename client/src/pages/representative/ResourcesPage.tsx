import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { Package, Plus, Pencil, Trash2 } from 'lucide-react'
import { getResources, createResource, updateResource, deleteResource } from '../../api/resources.api'
import type { Resource } from '../../types/entities'
import { PageHeader, Modal, ConfirmModal, Button, FormField, Select, Spinner, EmptyState } from '../../components/ui'

const resourceTypes = ['Food', 'Medicine', 'Shelter', 'Clothing', 'Water', 'Sanitation', 'Other']
const empty = { resourceId: '', type: 'Food', quantity: 0, location: '', isDonation: false }

export default function ResourcesPage() {
    const qc = useQueryClient()
    const [showAdd, setShowAdd] = useState(false)
    const [editTarget, setEditTarget] = useState<Resource | null>(null)
    const [deleteTarget, setDeleteTarget] = useState<string | null>(null)
    const [form, setForm] = useState<typeof empty>(empty)

    const { data: resources = [], isLoading } = useQuery({ queryKey: ['resources'], queryFn: getResources })
    const inv = () => qc.invalidateQueries({ queryKey: ['resources'] })
    const createMut = useMutation({ mutationFn: createResource, onSuccess: () => { inv(); setShowAdd(false); setForm(empty) } })
    const updateMut = useMutation({ mutationFn: ({ id, data }: any) => updateResource(id, data), onSuccess: () => { inv(); setEditTarget(null) } })
    const deleteMut = useMutation({ mutationFn: deleteResource, onSuccess: inv })

    const openEdit = (r: Resource) => {
        setEditTarget(r)
        setForm({ resourceId: r.resourceId, type: r.type, quantity: r.quantity, location: r.location, isDonation: r.isDonation })
    }

    // Plain function, not a nested component — avoids focus loss
    const formJSX = (onSubmit: () => void, loading: boolean, onCancel: () => void) => (
        <form onSubmit={(e) => { e.preventDefault(); onSubmit() }} className="space-y-4">
            <FormField label="Resource ID">
                <input
                    className="w-full px-3 py-2 rounded-lg border text-sm outline-none focus:ring-2"
                    style={{ borderColor: 'var(--color-border)', color: 'var(--color-text)' }}
                    placeholder="e.g. RES-001"
                    value={form.resourceId}
                    onChange={e => setForm(p => ({ ...p, resourceId: e.target.value }))}
                    required
                />
            </FormField>
            <div className="grid grid-cols-2 gap-3">
                <FormField label="Type">
                    <Select value={form.type} onChange={e => setForm(p => ({ ...p, type: e.target.value }))}>
                        {resourceTypes.map(t => <option key={t}>{t}</option>)}
                    </Select>
                </FormField>
                <FormField label="Quantity">
                    <input
                        type="number"
                        className="w-full px-3 py-2 rounded-lg border text-sm outline-none focus:ring-2"
                        style={{ borderColor: 'var(--color-border)', color: 'var(--color-text)' }}
                        value={form.quantity}
                        onChange={e => setForm(p => ({ ...p, quantity: +e.target.value }))}
                    />
                </FormField>
            </div>
            <FormField label="Location">
                <input
                    className="w-full px-3 py-2 rounded-lg border text-sm outline-none focus:ring-2"
                    style={{ borderColor: 'var(--color-border)', color: 'var(--color-text)' }}
                    placeholder="e.g. Warehouse B, Zone 2"
                    value={form.location}
                    onChange={e => setForm(p => ({ ...p, location: e.target.value }))}
                    required
                />
            </FormField>
            <FormField label="Source">
                <label className="flex items-center gap-3 cursor-pointer">
                    <input type="checkbox" checked={form.isDonation}
                        onChange={e => setForm(p => ({ ...p, isDonation: e.target.checked }))}
                        className="w-4 h-4 rounded" />
                    <span className="text-sm" style={{ color: 'var(--color-text)' }}>This is a donation</span>
                </label>
            </FormField>
            <div className="flex justify-end gap-3 pt-2">
                <Button variant="ghost" type="button" onClick={onCancel}>Cancel</Button>
                <Button variant="primary" type="submit" disabled={loading}>Save</Button>
            </div>
        </form>
    )

    return (
        <div>
            <PageHeader title="Resources" subtitle="Track all aid resources and donations"
                action={<Button variant="primary" onClick={() => { setShowAdd(true); setForm(empty) }}><Plus size={14} /> Add Resource</Button>} />

            <div className="bg-white rounded-2xl border overflow-hidden" style={{ borderColor: 'var(--color-border)' }}>
                {isLoading ? <Spinner /> : resources.length === 0 ? (
                    <EmptyState icon={<Package size={22} />} title="No resources tracked" />
                ) : (
                    <table className="w-full text-sm">
                        <thead>
                            <tr style={{ background: '#fafaf9', borderBottom: '1px solid var(--color-border)' }}>
                                {['ID', 'Type', 'Quantity', 'Location', 'Source', 'Actions'].map(h => (
                                    <th key={h} className="text-left px-5 py-3 text-[10px] font-bold uppercase tracking-wider" style={{ color: 'var(--color-muted)' }}>{h}</th>
                                ))}
                            </tr>
                        </thead>
                        <tbody>
                            {resources.map((r) => (
                                <tr key={r._id} className="border-b hover:bg-stone-50" style={{ borderColor: 'var(--color-border)' }}>
                                    <td className="px-5 py-3.5 font-mono text-xs font-semibold" style={{ color: 'var(--color-primary)' }}>{r.resourceId}</td>
                                    <td className="px-5 py-3.5"><span className="px-2 py-0.5 rounded-full text-[10px] font-semibold" style={{ background: '#fef3c7', color: '#d97706' }}>{r.type}</span></td>
                                    <td className="px-5 py-3.5 font-semibold" style={{ color: 'var(--color-text)' }}>{r.quantity.toLocaleString()}</td>
                                    <td className="px-5 py-3.5" style={{ color: 'var(--color-muted)' }}>{r.location}</td>
                                    <td className="px-5 py-3.5">
                                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-semibold ${r.isDonation ? 'bg-green-100 text-green-700' : 'bg-stone-100 text-stone-600'}`}>
                                            {r.isDonation ? 'Donation' : 'Procurement'}
                                        </span>
                                    </td>
                                    <td className="px-5 py-3.5">
                                        <div className="flex gap-1">
                                            <button onClick={() => openEdit(r)} className="p-1.5 rounded-lg hover:bg-stone-100"><Pencil size={13} style={{ color: 'var(--color-primary)' }} /></button>
                                            <button onClick={() => setDeleteTarget(r._id)} className="p-1.5 rounded-lg hover:bg-red-50"><Trash2 size={13} style={{ color: 'var(--color-danger)' }} /></button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                )}
            </div>

            <Modal open={showAdd} onClose={() => setShowAdd(false)} title="Add Resource">
                {formJSX(() => createMut.mutate(form), createMut.isPending, () => setShowAdd(false))}
            </Modal>
            <Modal open={!!editTarget} onClose={() => setEditTarget(null)} title="Edit Resource">
                {formJSX(() => editTarget && updateMut.mutate({ id: editTarget._id, data: form }), updateMut.isPending, () => setEditTarget(null))}
            </Modal>
            <ConfirmModal open={!!deleteTarget} onClose={() => setDeleteTarget(null)}
                onConfirm={() => deleteTarget && deleteMut.mutate(deleteTarget)}
                title="Delete Resource" message="This resource will be permanently removed." />
        </div>
    )
}
