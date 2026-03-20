import { NavLink } from 'react-router-dom';
import { LayoutDashboard, Kanban, Brain, Users, MessageSquare, Calendar, UsersRound } from 'lucide-react';

const navItems = [
  { to: '/', icon: LayoutDashboard, label: 'Dashboard', exact: true },
  { to: '/board', icon: Kanban, label: 'Kanban Board' },
  { to: '/calendar', icon: Calendar, label: 'Calendar' },
  { to: '/collab', icon: UsersRound, label: 'Collab Hub' },
  { to: '/insights', icon: Brain, label: 'AI Insights' },
  { to: '/team', icon: Users, label: 'Team Performance' },
  { to: '/meetings', icon: MessageSquare, label: 'Meetings' },
];

export default function Sidebar() {
  return (
    <aside className="sidebar">
      <div className="sidebar-logo">
        <div className="logo-text">🧠 Hindsight AI</div>
        <div className="logo-sub">Project Manager</div>
      </div>

      <nav className="sidebar-nav">
        {navItems.map(({ to, icon: Icon, label, exact }) => (
          <NavLink
            key={to}
            to={to}
            end={exact}
            className={({ isActive }) => `nav-item${isActive ? ' active' : ''}`}
          >
            <Icon size={18} />
            {label}
          </NavLink>
        ))}
      </nav>

      <div className="sidebar-footer">
        <div style={{ marginBottom: 4 }}>
          <span className="ai-status-dot" />
          Hindsight Engine Active
        </div>
        <div style={{ fontSize: 11, color: '#3c3c5a' }}>
          Action → Outcome → Memory → Better Action
        </div>
      </div>
    </aside>
  );
}
