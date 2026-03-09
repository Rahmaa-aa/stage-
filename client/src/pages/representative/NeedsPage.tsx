import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { Heart, Plus, Pencil, Trash2 } from 'lucide-react'
import { getNeeds, createNeed, updateNeed, deleteNeed } from '../../api/needs.api'
import { getRefugees } from '../../api/refugees.api'
import type { Need } from '../../types/entities'
import { PageHeader, Modal, ConfirmModal, Button, FormField, Select, Spinner, EmptyState } from '../../components/ui'

const needTypes = ['Medical', 'Food', 'Clothing', 'Legal', 'Psychological', 'Educational', 'Other']
const empty = { nomBesoin: '', typeBesoin: 'Medical', gravity: 3, refugee: '', feasibility: true }

export default function NeedsPage() {
    const qc = useQueryClient()
    const [showAdd, setShowAdd] = useState(false)
    const [editTarget, setEditTarget] = useState<Need | null>(null)
    const [deleteTarget, setDeleteTarget] = useState<string | null>(null)
    const [form, setForm] = useState<typeof empty>(empty)

    const { data: needs = [], isLoading } = useQuery({ queryKey: ['needs'], queryFn: getNeeds })
    const { data: refugees = [] } = useQuery({ queryKey: ['refugees'], queryFn: getRefugees })
    const inv = () => qc.invalidateQueries({ queryKey: ['needs'] })
    const createMut = useMutation({ mutationFn: createNeed, onSuccess: () => { inv(); setShowAdd(false); setForm(empty) } })
    const updateMut = useMutation({ mutationFn: ({ id, data }: any) => updateNeed(id, data), onSuccess: () => { inv(); setEditTarget(null) } })
    const deleteMut = useMutation({ mutationFn: deleteNeed, onSuccess: inv })

    const openEdit = (n: Need) => {
        setEditTarget(n)
        setForm({ nomBesoin: n.nomBesoin, typeBesoin: n.typeBesoin, gravity: n.gravity, refugee: typeof n.refugee === 'object' ? n.refugee?._id ?? '' : n.refugee, feasibility: n.feasibility })
    }

    const gravityColor = (g: number) => g >= 4 ? '#ef4444' : g >= 3 ? '#f59e0b' : '#22c55e'

    // Plain function returning JSX (not a nested component) — preserves input focus
    const formJSX = (onSubmit: () => void, loading: boolean, onCancel: () => void) => (
        <form onSubmit={(e) => { e.preventDefault(); onSubmit() }} className="space-y-4">
            <FormField label="Refugee">
                <Select value={form.refugee} onChange={e => setForm(p => ({ ...p, refugee: e.target.value }))} required>
                    <option value="">— Select Refugee —</option>
                    {refugees.map(r => <option key={r._id} value={r._id}>{r.name} {r.surname}</option>)}
                </Select>
            </FormField>
            <FormField label="Need Name">
                <input
                    className="w-full px-3 py-2 rounded-lg border text-sm outline-none focus:ring-2"
                    style={{ borderColor: 'var(--color-border)', color: 'var(--color-text)' }}
                    placeholder="e.g. Insulin medication"
                    value={form.nomBesoin}
                    onChange={e => setForm(p => ({ ...p, nomBesoin: e.target.value }))}
                    required
                />
            </FormField>
            <div className="grid grid-cols-2 gap-3">
                <FormField label="Type">
                    <Select value={form.typeBesoin} onChange={e => setForm(p => ({ ...p, typeBesoin: e.target.value }))}>
                        {needTypes.map(t => <option key={t}>{t}</option>)}
                    </Select>
                </FormField>
                <FormField label={`Gravity (${form.gravity}/5)`}>
                    <input type="range" min={1} max={5} value={form.gravity}
                        onChange={e => setForm(p => ({ ...p, gravity: +e.target.value }))}
                        className="w-full mt-2" style={{ accentColor: 'var(--color-primary)' }} />
                </FormField>
            </div>
            <FormField label="Feasibility">
                <label className="flex items-center gap-3 cursor-pointer">
                    <input type="checkbox" checked={form.feasibility}
                        onChange={e => setForm(p => ({ ...p, feasibility: e.target.checked }))}
                        className="w-4 h-4" />
                    <span className="text-sm" style={{ color: 'var(--color-text)' }}>Can be addressed with current resources</span>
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
            <PageHeader title="Needs" subtitle="Track humanitarian needs of camp residents"
                action={<Button variant="primary" onClick={() => { setShowAdd(true); setForm(empty) }}><Plus size={14} /> Add Need</Button>} />

            <div className="bg-white rounded-2xl border overflow-hidden" style={{ borderColor: 'var(--color-border)' }}>
                {isLoading ? <Spinner /> : needs.length === 0 ? (
                    <EmptyState icon={<Heart size={22} />} title="No needs recorded" />
                ) : (
                    <table className="w-full text-sm">
                        <thead>
                            <tr style={{ background: '#fafaf9', borderBottom: '1px solid var(--color-border)' }}>
                                {['Refugee', 'Need', 'Type', 'Gravity', 'Feasibility', 'Actions'].map(h => (
                                    <th key={h} className="text-left px-5 py-3 text-[10px] font-bold uppercase tracking-wider" style={{ color: 'var(--color-muted)' }}>{h}</th>
                                ))}
                            </tr>
                        </thead>
                        <tbody>
                            {needs.map((n) => (
                                <tr key={n._id} className="border-b hover:bg-stone-50" style={{ borderColor: 'var(--color-border)' }}>
                                    <td className="px-5 py-3.5 font-semibold" style={{ color: 'var(--color-text)' }}>
                                        {typeof n.refugee === 'object' ? `${n.refugee.name} ${n.refugee.surname}` : n.refugee}
                                    </td>
                                    <td className="px-5 py-3.5" style={{ color: 'var(--color-text)' }}>{n.nomBesoin}</td>
                                    <td className="px-5 py-3.5"><span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-blue-50 text-blue-700">{n.typeBesoin}</span></td>
                                    <td className="px-5 py-3.5">
                                        <div className="flex items-center gap-1">
                                            {[1, 2, 3, 4, 5].map(i => <span key={i} className="text-base" style={{ opacity: i <= n.gravity ? 1 : 0.2, color: gravityColor(n.gravity) }}>★</span>)}
                                        </div>
                                    </td>
                                    <td className="px-5 py-3.5">
                                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-semibold ${n.feasibility ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                                            {n.feasibility ? 'Feasible' : 'Blocked'}
                                        </span>
                                    </td>
                                    <td className="px-5 py-3.5">
                                        <div className="flex gap-1">
                                            <button onClick={() => openEdit(n)} className="p-1.5 rounded-lg hover:bg-stone-100"><Pencil size={13} style={{ color: 'var(--color-primary)' }} /></button>
                                            <button onClick={() => setDeleteTarget(n._id)} className="p-1.5 rounded-lg hover:bg-red-50"><Trash2 size={13} style={{ color: 'var(--color-danger)' }} /></button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                )}
            </div>

            <Modal open={showAdd} onClose={() => setShowAdd(false)} title="Add Need">
                {formJSX(() => createMut.mutate(form), createMut.isPending, () => setShowAdd(false))}
            </Modal>
            <Modal open={!!editTarget} onClose={() => setEditTarget(null)} title="Edit Need">
                {formJSX(() => editTarget && updateMut.mutate({ id: editTarget._id, data: form }), updateMut.isPending, () => setEditTarget(null))}
            </Modal>
            <ConfirmModal open={!!deleteTarget} onClose={() => setDeleteTarget(null)}
                onConfirm={() => deleteTarget && deleteMut.mutate(deleteTarget)}
                title="Delete Need" message="This need record will be removed." />
        </div>
    )
}
