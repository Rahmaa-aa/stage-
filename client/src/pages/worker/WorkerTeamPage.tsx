import { useQuery } from '@tanstack/react-query'
import { Users } from 'lucide-react'
import { getTeams } from '../../api/teams.api'
import { useAuthStore } from '../../store/auth.store'
import { PageHeader, Avatar, Spinner, EmptyState } from '../../components/ui'

export default function WorkerTeamPage() {
    const user = useAuthStore((s) => s.user)
    const { data: teams = [], isLoading } = useQuery({ queryKey: ['teams'], queryFn: getTeams })

    // A worker CAN lead multiple teams per spec: "il peut appartenir à plusieurs équipes"
    const myTeams = teams.filter(t =>
        t.worker && typeof t.worker === 'object' && t.worker._id === user?._id
    )

    if (isLoading) return <Spinner />

    return (
        <div>
            <PageHeader title="My Teams" subtitle={`You supervise ${myTeams.length} team${myTeams.length !== 1 ? 's' : ''}`} />

            {myTeams.length === 0 ? (
                <EmptyState icon={<Users size={24} />} title="No teams assigned" description="Contact your representative to be assigned to a team." />
            ) : (
                <div className="space-y-4">
                    {myTeams.map((t) => {
                        const memberCount = (t.volunteers?.length ?? 0) + 1 // +1 for the worker themselves
                        return (
                            <div key={t._id} className="bg-white rounded-2xl border p-6" style={{ borderColor: 'var(--color-border)' }}>
                                <div className="flex items-start justify-between mb-5">
                                    <div>
                                        <h2 className="font-bold text-lg" style={{ color: 'var(--color-text)' }}>Team {t.number}</h2>
                                        {t.service && typeof t.service === 'object' && (
                                            <span className="mt-1 inline-block px-2.5 py-0.5 rounded-full text-xs font-semibold"
                                                style={{ background: 'var(--color-primary-light)', color: 'var(--color-primary)' }}>
                                                {t.service.name}
                                            </span>
                                        )}
                                    </div>
                                    <div className="flex items-center gap-3">
                                        <span className="px-3 py-1 rounded-full text-xs font-bold"
                                            style={{ background: '#f0fdfa', color: '#0d9488' }}>
                                            {memberCount} member{memberCount !== 1 ? 's' : ''}
                                        </span>
                                    </div>
                                </div>

                                <p className="text-[10px] font-bold uppercase tracking-widest mb-3" style={{ color: 'var(--color-muted)' }}>Volunteers</p>

                                {(t.volunteers?.length ?? 0) === 0 ? (
                                    <p className="text-sm" style={{ color: 'var(--color-muted)' }}>No volunteers assigned to this team yet.</p>
                                ) : (
                                    <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                                        {t.volunteers?.map((v) => (
                                            <div key={v._id} className="flex items-center gap-3 p-3 rounded-xl"
                                                style={{ background: '#fafaf9', border: '1px solid var(--color-border)' }}>
                                                <Avatar name={v.name} surname={v.surname} size="md" />
                                                <div>
                                                    <p className="text-sm font-semibold" style={{ color: 'var(--color-text)' }}>{v.name} {v.surname}</p>
                                                    {v.métier && <p className="text-xs" style={{ color: 'var(--color-muted)' }}>{v.métier}</p>}
                                                    {v.nationality && <p className="text-xs" style={{ color: 'var(--color-muted)' }}>{v.nationality}</p>}
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>
                        )
                    })}
                </div>
            )}
        </div>
    )
}
