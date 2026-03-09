import { useQuery } from '@tanstack/react-query'
import { CheckSquare } from 'lucide-react'
import { getServices } from '../../api/services.api'
import { PageHeader, Spinner, EmptyState } from '../../components/ui'

const typeColors: Record<string, { bg: string; color: string; border: string }> = {
    Healthcare: { bg: '#fef2f2', color: '#ef4444', border: '#fecaca' },
    Logistics: { bg: '#eff6ff', color: '#3b82f6', border: '#bfdbfe' },
    Education: { bg: '#f0fdf4', color: '#22c55e', border: '#bbf7d0' },
    Legal: { bg: '#fdf4ff', color: '#a855f7', border: '#e9d5ff' },
    Nutrition: { bg: '#fffbeb', color: '#f59e0b', border: '#fde68a' },
    Hygiene: { bg: '#f0fdfa', color: '#0d9488', border: '#99f6e4' },
}

export default function MyServicesPage() {
    const { data: services = [], isLoading } = useQuery({ queryKey: ['services'], queryFn: getServices })

    if (isLoading) return <Spinner />

    return (
        <div>
            <PageHeader title="Services" subtitle="Active humanitarian services in the camp" />

            {services.length === 0 ? (
                <EmptyState icon={<CheckSquare size={24} />} title="No services available" description="Services will appear here once configured by the representative." />
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {services.map((s) => {
                        const c = typeColors[s.type] ?? { bg: '#fafaf9', color: '#78716c', border: '#e7e5e4' }
                        return (
                            <div key={s._id} className="bg-white rounded-2xl border p-5 flex items-start gap-4 hover:shadow-md transition-shadow"
                                style={{ borderColor: 'var(--color-border)', borderLeft: `4px solid ${c.color}` }}>
                                <div className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0"
                                    style={{ background: c.bg, color: c.color }}>
                                    <CheckSquare size={18} />
                                </div>
                                <div className="flex-1">
                                    <h3 className="font-bold text-sm" style={{ color: 'var(--color-text)' }}>{s.name}</h3>
                                    <span className="mt-1.5 inline-block px-2 py-0.5 rounded-full text-[10px] font-semibold"
                                        style={{ background: c.bg, color: c.color, border: `1px solid ${c.border}` }}>
                                        {s.type}
                                    </span>
                                </div>
                                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-green-100 text-green-700">ACTIVE</span>
                            </div>
                        )
                    })}
                </div>
            )}
        </div>
    )
}
