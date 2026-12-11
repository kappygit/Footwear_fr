import React, { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Footprints,
  Warehouse,
  Truck,
  ReceiptText,
  CreditCard,
  Users,
  BarChart3,
  Briefcase,
  LogOut,
  Layers,
  X,
} from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import { UserProfileModal } from '../common/UserProfileModal';

interface NavItem {
  to: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  badge?: string;
}

interface NavGroup {
  group: string;
  items: NavItem[];
}

const navGroups: NavGroup[] = [
  {
    group: 'MAIN',
    items: [
      { to: '/', label: 'Overview', icon: LayoutDashboard },
      { to: '/catalog', label: 'Footwear Catalog', icon: Footprints, badge: '500+' },
    ],
  },
  {
    group: 'OPERATIONS',
    items: [
      { to: '/inventory', label: 'Godowns & Live Stock', icon: Warehouse, badge: '3' },
      { to: '/procurement', label: 'Purchasing & GRN', icon: Truck },
      { to: '/sales', label: 'Sales & Invoicing', icon: ReceiptText },
      { to: '/fieldforce', label: 'Field Force & Reps', icon: Briefcase },
    ],
  },
  {
    group: 'FINANCE & CRM',
    items: [
      { to: '/finance', label: 'Finance & Ledger', icon: CreditCard },
      { to: '/crm', label: 'CRM & Lead Pipeline', icon: Users, badge: '13' },
      { to: '/reports', label: 'Reports Hub', icon: BarChart3 },
    ],
  },
];

interface SidebarProps {
  mobileOpen?: boolean;
  onMobileClose?: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ mobileOpen = false, onMobileClose }) => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [isProfileOpen, setIsProfileOpen] = useState(false);

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const sidebarContent = (
    <div className="flex flex-col h-full bg-white select-none">
      {/* Brand Header */}
      <div className="h-16 px-5 border-b border-gray-200 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-primary-600 flex items-center justify-center text-white shrink-0">
            <Layers className="w-4 h-4" />
          </div>
          <div className="min-w-0">
            <h1 className="font-semibold text-gray-900 text-sm tracking-tight leading-none truncate">
              Karishma Footwear
            </h1>
            <p className="text-[11px] text-gray-500 font-medium mt-1 truncate">
              Enterprise ERP
            </p>
          </div>
        </div>

        {onMobileClose && (
          <button
            onClick={onMobileClose}
            className="lg:hidden p-1.5 rounded-md text-gray-400 hover:text-gray-600 hover:bg-gray-100 transition-colors"
            aria-label="Close sidebar"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Navigation Links */}
      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-5">
        {navGroups.map((group) => (
          <div key={group.group} className="space-y-1">
            <div className="px-2.5 pb-1 text-[11px] font-medium text-gray-400">
              {group.group}
            </div>
            {group.items.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.to === '/'}
                  onClick={() => onMobileClose?.()}
                  className={({ isActive }) =>
                    `flex items-center justify-between px-2.5 py-2 rounded-lg text-xs font-medium transition-colors duration-150 ${
                      isActive
                        ? 'bg-gray-100 text-gray-950 font-semibold'
                        : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
                    }`
                  }
                >
                  {({ isActive }) => (
                    <>
                      <div className="flex items-center gap-2.5 truncate">
                        <Icon className={`w-4 h-4 shrink-0 ${isActive ? 'text-primary-600' : 'text-gray-400'}`} />
                        <span className="truncate">{item.label}</span>
                      </div>

                      {item.badge && (
                        <span
                          className={`px-1.5 py-0.2 rounded text-[10px] font-mono font-medium ${
                            isActive
                              ? 'bg-primary-100 text-primary-800'
                              : 'bg-gray-100 text-gray-600'
                          }`}
                        >
                          {item.badge}
                        </span>
                      )}
                    </>
                  )}
                </NavLink>
              );
            })}
          </div>
        ))}
      </nav>

      {/* User Footer Profile */}
      <div className="p-3 border-t border-gray-200">
        <div className="flex items-center justify-between p-1.5 rounded-lg hover:bg-gray-50 transition-colors duration-150">
          <button
            onClick={() => setIsProfileOpen(true)}
            className="flex items-center gap-2.5 min-w-0 flex-1 text-left cursor-pointer"
          >
            <div className="w-8 h-8 rounded-full bg-primary-600 text-white flex items-center justify-center font-medium text-xs shrink-0">
              {user ? user[0].toUpperCase() : 'A'}
            </div>
            <div className="truncate">
              <p className="text-xs font-medium text-gray-900 truncate">
                {user || 'Administrator'}
              </p>
              <p className="text-[10px] text-gray-500 truncate font-mono">
                mahi.local
              </p>
            </div>
          </button>

          <button
            onClick={handleLogout}
            className="p-1.5 text-gray-400 hover:text-error-600 hover:bg-error-50 rounded-md transition-colors duration-150 cursor-pointer ml-1"
            title="Sign out"
            aria-label="Sign out"
          >
            <LogOut className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {isProfileOpen && <UserProfileModal onClose={() => setIsProfileOpen(false)} />}
    </div>
  );

  return (
    <>
      {/* Desktop Fixed Sidebar */}
      <aside className="hidden lg:flex flex-col w-64 h-screen sticky top-0 border-r border-gray-200 shrink-0 z-30">
        {sidebarContent}
      </aside>

      {/* Mobile Drawer Overlay */}
      {mobileOpen && (
        <div className="lg:hidden fixed inset-0 z-50 flex">
          <div
            className="fixed inset-0 bg-black/30 backdrop-blur-[2px] transition-opacity"
            onClick={onMobileClose}
          />
          <aside className="relative w-72 max-w-[85vw] h-full bg-white shadow-xl border-r border-gray-200 z-10 animate-in slide-in-from-left duration-200">
            {sidebarContent}
          </aside>
        </div>
      )}
    </>
  );
};
