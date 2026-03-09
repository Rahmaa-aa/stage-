// cn utility for conditional classes
export function cn(...classes: (string | undefined | null | false)[]) {
    return classes.filter(Boolean).join(' ')
}

// StatusBadge
import type { HealthStatus } from '../../types/entities'
const statusStyles: Record<HealthStatus, string> = {
    STABLE: 'bg-green-100 text-green-800',
    CRITICAL: 'bg-red-100 text-red-800',
    NEED_MEDS: 'bg-amber-100 text-amber-800',
    RECOVERING: 'bg-blue-100 text-blue-800',
}
export function StatusBadge({ status }: { status: HealthStatus }) {
    return (
        <span className={cn('inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider', statusStyles[status])}>
            {status.replace('_', ' ')}
        </span>
    )
}

// Avatar with initials
export function Avatar({ name, surname, size = 'sm' }: { name?: string; surname?: string; size?: 'sm' | 'md' }) {
    const sz = size === 'md' ? 'w-10 h-10 text-sm' : 'w-7 h-7 text-xs'
    return (
        <div className={cn('rounded-full flex items-center justify-center font-bold text-white flex-shrink-0', sz)}
            style={{ background: 'var(--color-primary)' }}>
            {name?.[0]}{surname?.[0]}
        </div>
    )
}

// StatCard
export function StatCard({ label, value, icon, color = 'teal' }: {
    label: string; value: number | string; icon: React.ReactNode; color?: 'teal' | 'amber' | 'purple' | 'orange'
}) {
    const colors = {
        teal: { bg: '#f0fdfa', color: '#0d9488' },
        amber: { bg: '#fffbeb', color: '#f59e0b' },
        purple: { bg: '#fdf4ff', color: '#a855f7' },
        orange: { bg: '#fff7ed', color: '#f97316' },
    }
    const c = colors[color]
    return (
        <div className="bg-white rounded-2xl p-5 border transition-shadow hover:shadow-md" style={{ borderColor: 'var(--color-border)' }}>
            <div className="flex items-start justify-between mb-4">
                <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ background: c.bg, color: c.color }}>
                    {icon}
                </div>
            </div>
            <p className="text-2xl font-bold" style={{ color: 'var(--color-text)' }}>{value}</p>
            <p className="text-[11px] font-semibold uppercase tracking-wider mt-1" style={{ color: 'var(--color-muted)' }}>{label}</p>
        </div>
    )
}

// PageHeader
export function PageHeader({ title, subtitle, action }: { title: string; subtitle?: string; action?: React.ReactNode }) {
    return (
        <div className="flex items-start justify-between pb-6 mb-6" style={{ borderBottom: '1px solid var(--color-border)' }}>
            <div>
                <h1 className="text-2xl font-bold tracking-tight" style={{ color: 'var(--color-text)' }}>{title}</h1>
                {subtitle && <p className="text-sm mt-1" style={{ color: 'var(--color-muted)' }}>{subtitle}</p>}
            </div>
            {action}
        </div>
    )
}

// OccupancyBar
export function OccupancyBar({ current, total }: { current: number; total: number }) {
    const pct = total > 0 ? (current / total) * 100 : 0
    const color = pct >= 100 ? '#ef4444' : pct >= 70 ? '#f59e0b' : '#0d9488'
    return (
        <div>
            <div className="flex justify-between text-xs font-semibold mb-1.5">
                <span style={{ color: 'var(--color-muted)' }}>Occupancy</span>
                <span style={{ color: 'var(--color-text)' }}>{current}/{total}</span>
            </div>
            <div className="h-1.5 rounded-full overflow-hidden" style={{ background: '#f5f5f4' }}>
                <div className="h-full rounded-full transition-all" style={{ width: `${Math.min(pct, 100)}%`, background: color }} />
            </div>
            <p className="text-right text-xs font-semibold mt-1" style={{ color }}>{pct.toFixed(0)}%</p>
        </div>
    )
}

// EmptyState
export function EmptyState({ icon, title, description }: { icon: React.ReactNode; title: string; description?: string }) {
    return (
        <div className="text-center py-16">
            <div className="w-14 h-14 rounded-2xl flex items-center justify-center mx-auto mb-4"
                style={{ background: 'var(--color-primary-light)', color: 'var(--color-primary)' }}>
                {icon}
            </div>
            <p className="font-semibold" style={{ color: 'var(--color-text)' }}>{title}</p>
            {description && <p className="text-sm mt-1" style={{ color: 'var(--color-muted)' }}>{description}</p>}
        </div>
    )
}

// SectionLabel
export function SectionLabel({ children }: { children: React.ReactNode }) {
    return <p className="text-[10px] font-bold uppercase tracking-widest mb-3" style={{ color: 'var(--color-muted)' }}>{children}</p>
}

// FormField
export function FormField({ label, children, error }: { label: string; children: React.ReactNode; error?: string }) {
    return (
        <div>
            <label className="block text-[10px] font-bold uppercase tracking-widest mb-1.5" style={{ color: 'var(--color-muted)' }}>{label}</label>
            {children}
            {error && <p className="text-red-500 text-xs mt-1">{error}</p>}
        </div>
    )
}

// Input
export function Input({ className, ...props }: React.InputHTMLAttributes<HTMLInputElement>) {
    return (
        <input
            className={cn('w-full px-3 py-2.5 rounded-lg text-sm outline-none transition-all', className)}
            style={{ border: '1px solid var(--color-border)', background: 'white', color: 'var(--color-text)' }}
            onFocus={e => e.target.style.borderColor = 'var(--color-primary)'}
            onBlur={e => e.target.style.borderColor = 'var(--color-border)'}
            {...props}
        />
    )
}

// Select
export function Select({ className, children, ...props }: React.SelectHTMLAttributes<HTMLSelectElement>) {
    return (
        <select
            className={cn('w-full px-3 py-2.5 rounded-lg text-sm outline-none', className)}
            style={{ border: '1px solid var(--color-border)', background: 'white', color: 'var(--color-text)' }}
            {...props}
        >
            {children}
        </select>
    )
}

// Textarea
export function Textarea({ className, ...props }: React.TextareaHTMLAttributes<HTMLTextAreaElement>) {
    return (
        <textarea
            className={cn('w-full px-3 py-2.5 rounded-lg text-sm outline-none resize-none', className)}
            style={{ border: '1px solid var(--color-border)', background: 'white', color: 'var(--color-text)' }}
            {...props}
        />
    )
}

// Button
export function Button({ variant = 'primary', className, children, ...props }: React.ButtonHTMLAttributes<HTMLButtonElement> & { variant?: 'primary' | 'danger' | 'ghost' }) {
    const styles = {
        primary: { background: 'var(--color-primary)', color: 'white' },
        danger: { background: 'var(--color-danger)', color: 'white' },
        ghost: { background: 'transparent', color: 'var(--color-muted)' },
    }
    return (
        <button
            className={cn('flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold transition-all cursor-pointer disabled:opacity-60', className)}
            style={styles[variant]}
            {...props}
        >
            {children}
        </button>
    )
}

// Modal / Dialog
export function Modal({ open, onClose, title, children }: { open: boolean; onClose: () => void; title: string; children: React.ReactNode }) {
    if (!open) return null
    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center" style={{ background: 'rgba(0,0,0,0.4)' }}
            onClick={e => { if (e.target === e.currentTarget) onClose() }}>
            <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md mx-4 overflow-hidden">
                <div className="flex items-center justify-between px-6 py-4" style={{ borderBottom: '1px solid var(--color-border)' }}>
                    <h2 className="font-bold text-base" style={{ color: 'var(--color-text)' }}>{title}</h2>
                    <button onClick={onClose} className="text-stone-400 hover:text-stone-800 text-lg transition-colors">✕</button>
                </div>
                <div className="px-6 py-5 space-y-4">{children}</div>
            </div>
        </div>
    )
}

// ConfirmModal
export function ConfirmModal({ open, onClose, onConfirm, title, message }: {
    open: boolean; onClose: () => void; onConfirm: () => void; title: string; message?: string;
}) {
    if (!open) return null
    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center" style={{ background: 'rgba(0,0,0,0.4)' }}>
            <div className="bg-white rounded-2xl shadow-2xl w-full max-w-sm mx-4 p-6">
                <h2 className="font-bold text-base mb-2" style={{ color: 'var(--color-text)' }}>{title}</h2>
                {message && <p className="text-sm mb-6" style={{ color: 'var(--color-muted)' }}>{message}</p>}
                <div className="flex justify-end gap-3">
                    <Button variant="ghost" onClick={onClose}>Cancel</Button>
                    <Button variant="danger" onClick={() => { onConfirm(); onClose(); }}>Delete</Button>
                </div>
            </div>
        </div>
    )
}

// LoadingSpinner
export function Spinner() {
    return (
        <div className="flex items-center justify-center py-12">
            <div className="w-8 h-8 rounded-full border-2 border-t-transparent animate-spin"
                style={{ borderColor: 'var(--color-primary)', borderTopColor: 'transparent' }} />
        </div>
    )
}

// Toast/Alert
export function Alert({ type = 'error', message }: { type?: 'error' | 'success'; message: string }) {
    const styles = {
        error: 'bg-red-50 border-red-200 text-red-700',
        success: 'bg-green-50 border-green-200 text-green-700',
    }
    return (
        <div className={cn('px-3 py-2.5 rounded-lg text-sm border', styles[type])}>
            {message}
        </div>
    )
}
