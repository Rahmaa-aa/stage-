import { Outlet, NavLink, useNavigate } from 'react-router-dom'
import { useAuthStore } from '../../store/auth.store'
import {
    LayoutDashboard, Building2, Users, Package, Heart,
    Home, Zap, CheckSquare, LogOut, Shield
} from 'lucide-react'

const navByRole = {
    representative: [
        { label: 'Overview', to: '/overview', icon: LayoutDashboard, section: 'Management' },
        { label: 'Associations', to: '/associations', icon: Building2, section: 'Management' },
        { label: 'Teams', to: '/teams', icon: Users, section: 'Management' },
        { label: 'Resources', to: '/resources', icon: Package, section: 'Aid & Logistics' },
        { label: 'Needs', to: '/needs', icon: Heart, section: 'Aid & Logistics' },
        { label: 'Services', to: '/services', icon: CheckSquare, section: 'Aid & Logistics' },
    ],
    worker: [
        { label: 'My Tent', to: '/tent', icon: Home, section: 'My Area' },
        { label: 'My Teams', to: '/worker-team', icon: Users, section: 'My Area' },
    ],
    volunteer: [
        { label: 'My Team', to: '/my-team', icon: Zap, section: 'Operations' },
        { label: 'Services', to: '/my-services', icon: CheckSquare, section: 'Operations' },
    ],
}

export default function AppLayout() {
    const { user, logout } = useAuthStore()
    const navigate = useNavigate()
    const role = user?.role ?? 'volunteer'
    const links = navByRole[role] ?? []

    const handleLogout = () => {
        logout()
        navigate('/login')
    }

    // Group links by section
    const sections = links.reduce<Record<string, typeof links>>((acc, link) => {
        if (!acc[link.section]) acc[link.section] = []
        acc[link.section].push(link)
        return acc
    }, {})

    return (
        <div className="flex min-h-screen" style={{ background: 'var(--color-bg)' }}>
            {/* Sidebar */}
            <aside className="flex flex-col w-64 min-h-screen flex-shrink-0"
                style={{ background: 'var(--color-sidebar)' }}>

                {/* Logo */}
                <div className="flex items-center gap-3 px-5 py-6 border-b border-stone-700">
                    <div className="w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0"
                        style={{ background: 'var(--color-primary)' }}>
                        <Shield size={16} className="text-white" />
                    </div>
                    <div>
                        <p className="font-bold text-white text-sm tracking-wide">REFCAMP</p>
                        <p className="text-stone-500 text-[10px] uppercase tracking-widest">Tunisia</p>
                    </div>
                </div>

                {/* Nav */}
                <nav className="flex-1 px-3 py-5 overflow-y-auto">
                    {Object.entries(sections).map(([section, links]) => (
                        <div key={section} className="mb-6">
                            <p className="text-stone-600 text-[9px] font-bold uppercase tracking-widest px-3 mb-2">
                                {section}
                            </p>
                            <div className="space-y-0.5">
                                {links.map(({ label, to, icon: Icon }) => (
                                    <NavLink key={to} to={to}
                                        className={({ isActive }) =>
                                            `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all ${isActive
                                                ? 'text-white'
                                                : 'text-stone-400 hover:text-white hover:bg-white/5'
                                            }`
                                        }
                                        style={({ isActive }) => isActive ? { background: 'var(--color-primary)' } : {}}
                                    >
                                        <Icon size={15} className="flex-shrink-0" />
                                        <span>{label}</span>
                                    </NavLink>
                                ))}
                            </div>
                        </div>
                    ))}
                </nav>

                {/* User + Logout */}
                <div className="px-3 py-4 border-t border-stone-700">
                    <div className="flex items-center gap-3 px-3 py-2 mb-2 rounded-lg bg-white/5">
                        <div className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold text-white flex-shrink-0"
                            style={{ background: 'var(--color-primary)' }}>
                            {user?.name?.[0]}{user?.surname?.[0]}
                        </div>
                        <div className="flex-1 min-w-0">
                            <p className="text-xs font-semibold text-white truncate">{user?.name} {user?.surname}</p>
                            <p className="text-stone-500 text-[10px] capitalize">{user?.role}</p>
                        </div>
                    </div>
                    <button onClick={handleLogout}
                        className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm text-stone-400 hover:text-red-400 hover:bg-red-400/10 transition-all">
                        <LogOut size={15} />
                        <span>Sign Out</span>
                    </button>
                </div>
            </aside>

            {/* Main content */}
            <main className="flex-1 overflow-auto p-8">
                <div className="max-w-6xl mx-auto">
                    <Outlet />
                </div>
            </main>
        </div>
    )
}
