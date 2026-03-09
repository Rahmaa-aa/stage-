import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { CheckSquare, Plus, Pencil, Trash2 } from 'lucide-react'
import { getServices, createService, updateService, deleteService } from '../../api/services.api'
import type { Service } from '../../types/entities'
import { PageHeader, Modal, ConfirmModal, Button, FormField, Select, Spinner, EmptyState } from '../../components/ui'

const serviceTypes = ['Healthcare', 'Nutrition', 'Education', 'Legal', 'Logistics', 'Hygiene', 'Psychosocial', 'Other']

const typeColors: Record<string, { bg: string; color: string }> = {
    Healthcare: { bg: '#fef2f2', color: '#ef4444' },
    Nutrition: { bg: '#fffbeb', color: '#f59e0b' },
    Education: { bg: '#f0fdf4', color: '#22c55e' },
    Legal: { bg: '#fdf4ff', color: '#a855f7' },
    Logistics: { bg: '#eff6ff', color: '#3b82f6' },
    Hygiene: { bg: '#f0fdfa', color: '#0d9488' },
    Psychosocial: { bg: '#fff7ed', color: '#f97316' },
    Other: { bg: '#fafaf9', color: '#78716c' },
}

const empty = { name: '', type: 'Healthcare' }

export default function ServicesPage() {
    const qc = useQueryClient()
    const [showAdd, setShowAdd] = useState(false)
    const [editTarget, setEditTarget] = useState<Service | null>(null)
    const [deleteTarget, setDeleteTarget] = useState<string | null>(null)
    const [form, setForm] = useState(empty)

    const { data: services = [], isLoading } = useQuery({ queryKey: ['services'], queryFn: getServices })
    const inv = () => qc.invalidateQueries({ queryKey: ['services'] })
    const createMut = useMutation({ mutationFn: createService, onSuccess: () => { inv(); setShowAdd(false); setForm(empty) } })
    const updateMut = useMutation({ mutationFn: ({ id, data }: any) => updateService(id, data), onSuccess: () => { inv(); setEditTarget(null) } })
    const deleteMut = useMutation({ mutationFn: deleteService, onSuccess: inv })

    const openEdit = (s: Service) => { setEditTarget(s); setForm({ name: s.name, type: s.type }) }

    // Plain function, not nested component — avoids focus loss on every keystroke
    const formJSX = (onSubmit: () => void, loading: boolean, onCancel: () => void) => (
        <form onSubmit={(e) => { e.preventDefault(); onSubmit() }} className="space-y-4">
            <FormField label="Service Name">
                <input
                    className="w-full px-3 py-2 rounded-lg border text-sm outline-none focus:ring-2"
                    style={{ borderColor: 'var(--color-border)', color: 'var(--color-text)' }}
                    placeholder="e.g. Primary Healthcare Unit"
                    value={form.name}
                    onChange={e => setForm(p => ({ ...p, name: e.target.value }))}
                    required
                />
            </FormField>
            <FormField label="Service Type">
                <Select value={form.type} onChange={e => setForm(p => ({ ...p, type: e.target.value }))}>
                    {serviceTypes.map(t => <option key={t}>{t}</option>)}
                </Select>
            </FormField>
            {/* Type preview */}
            <div className="flex items-center gap-2 p-3 rounded-xl" style={{ background: '#fafaf9', border: '1px solid var(--color-border)' }}>
                <span className="text-xs" style={{ color: 'var(--color-muted)' }}>Preview:</span>
                <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold"
                    style={{ background: typeColors[form.type]?.bg, color: typeColors[form.type]?.color }}>
                    {form.type}
                </span>
            </div>
            <div className="flex justify-end gap-3 pt-2">
                <Button variant="ghost" type="button" onClick={onCancel}>Cancel</Button>
                <Button variant="primary" type="submit" disabled={loading}>Save</Button>
            </div>
        </form>
    )

    return (
        <div>
            <PageHeader
                title="Services"
                subtitle="Define humanitarian services available in the camp — assigned to teams"
                action={<Button variant="primary" onClick={() => { setShowAdd(true); setForm(empty) }}><Plus size={14} /> Add Service</Button>}
            />

            {/* Flow info banner */}
            <div className="mb-6 p-4 rounded-2xl flex items-start gap-3"
                style={{ background: 'var(--color-primary-light)', border: '1px solid var(--color-primary)' }}>
                <CheckSquare size={16} style={{ color: 'var(--color-primary)', marginTop: 2 }} className="flex-shrink-0" />
                <p className="text-sm" style={{ color: 'var(--color-primary)' }}>
                    Services define the kind of aid each team delivers.
                    Create a service here, then go to <strong>Teams</strong> to assign it.
                    Volunteers of that team will see their service in their dashboard.
                </p>
            </div>

            {isLoading ? (
                <Spinner />
            ) : services.length === 0 ? (
                <EmptyState icon={<CheckSquare size={22} />} title="No services yet"
                    description="Create your first humanitarian service to assign to teams and volunteers." />
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {services.map((s) => {
                        const c = typeColors[s.type] ?? typeColors['Other']
                        return (
                            <div key={s._id}
                                className="bg-white rounded-2xl border p-5 flex flex-col gap-3 hover:shadow-md transition-shadow"
                                style={{ borderColor: 'var(--color-border)', borderLeft: `4px solid ${c.color}` }}>
                                <div className="flex items-start justify-between">
                                    <div>
                                        <h3 className="font-bold text-sm leading-snug" style={{ color: 'var(--color-text)' }}>{s.name}</h3>
                                        <span className="mt-2 inline-block px-2.5 py-0.5 rounded-full text-[10px] font-bold"
                                            style={{ background: c.bg, color: c.color }}>
                                            {s.type}
                                        </span>
                                    </div>
                                    <div className="flex items-center gap-1 ml-2">
                                        <button onClick={() => openEdit(s)} className="p-1.5 rounded-lg hover:bg-stone-100 transition-colors">
                                            <Pencil size={13} style={{ color: 'var(--color-primary)' }} />
                                        </button>
                                        <button onClick={() => setDeleteTarget(s._id)} className="p-1.5 rounded-lg hover:bg-red-50 transition-colors">
                                            <Trash2 size={13} style={{ color: 'var(--color-danger)' }} />
                                        </button>
                                    </div>
                                </div>
                            </div>
                        )
                    })}
                </div>
            )}

            <Modal open={showAdd} onClose={() => setShowAdd(false)} title="Add Service">
                {formJSX(() => createMut.mutate(form), createMut.isPending, () => setShowAdd(false))}
            </Modal>
            <Modal open={!!editTarget} onClose={() => setEditTarget(null)} title="Edit Service">
                {formJSX(() => editTarget && updateMut.mutate({ id: editTarget._id, data: form }), updateMut.isPending, () => setEditTarget(null))}
            </Modal>
            <ConfirmModal open={!!deleteTarget} onClose={() => setDeleteTarget(null)}
                onConfirm={() => deleteTarget && deleteMut.mutate(deleteTarget)}
                title="Delete Service" message="Deleting this service will unlink it from any teams that reference it." />
        </div>
    )
}
