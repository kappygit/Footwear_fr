import React, { useState, useRef, useEffect } from 'react';
import {
  Search,
  Bell,
  Command,
  ChevronDown,
  Shield,
  ExternalLink,
  LogOut,
  Warehouse,
  Menu,
} from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import { UserProfileModal } from '../common/UserProfileModal';

interface HeaderProps {
  onToggleMobileSidebar?: () => void;
}

export const Header: React.FC<HeaderProps> = ({ onToggleMobileSidebar }) => {
  const { user, logout } = useAuth();
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [isClearanceModalOpen, setIsClearanceModalOpen] = useState(false);
  const [searchValue, setSearchValue] = useState('');
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Close dropdown on outside click
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setIsDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleLogout = async () => {
    setIsDropdownOpen(false);
    await logout();
  };

  return (
    <header className="h-16 px-4 sm:px-6 lg:px-8 flex items-center justify-between sticky top-0 z-20 bg-white/95 backdrop-blur-xs border-b border-gray-200 shadow-xs">
      {/* Left: Mobile Menu + Search */}
      <div className="flex items-center gap-3">
        {onToggleMobileSidebar && (
          <button
            onClick={onToggleMobileSidebar}
            className="lg:hidden p-2 rounded-lg text-gray-500 hover:text-gray-900 hover:bg-gray-100 transition-colors"
            aria-label="Open sidebar"
          >
            <Menu className="w-4 h-4" />
          </button>
        )}

        <div className="relative w-48 sm:w-72 lg:w-80">
          <div className="flex items-center gap-2 h-9 px-3 bg-gray-50 border border-gray-200 rounded-lg text-sm text-gray-700 focus-within:ring-2 focus-within:ring-primary-500/20 focus-within:border-primary-500 focus-within:bg-white transition-colors duration-150">
            <Search className="w-3.5 h-3.5 text-gray-400 shrink-0" />
            <input
              type="text"
              placeholder="Search inventory, orders..."
              value={searchValue}
              onChange={(e) => setSearchValue(e.target.value)}
              className="w-full bg-transparent text-sm text-gray-900 placeholder:text-gray-500 focus:outline-none"
            />
            <div className="hidden sm:flex items-center gap-0.5 px-1 py-0.2 rounded bg-white text-gray-400 font-mono text-[10px] shrink-0 border border-gray-200">
              <Command className="w-2.5 h-2.5" />
              <span>K</span>
            </div>
          </div>
        </div>
      </div>

      {/* Right: Telemetry + Notifications + Profile Popover */}
      <div className="flex items-center gap-2 sm:gap-3">
        {/* Status Pills (Desktop & Tablet) */}
        <div className="hidden md:flex items-center h-9 bg-white border border-gray-200 rounded-lg text-xs text-gray-600 divide-x divide-gray-200">
          <div className="flex items-center gap-1.5 px-2.5 py-1 font-medium hover:bg-gray-50 cursor-pointer transition-colors">
            <span className="w-1.5 h-1.5 rounded-full bg-primary-600 shrink-0" />
            <span className="text-gray-700">Central Godown</span>
            <ChevronDown className="w-3 h-3 text-gray-400" />
          </div>

          <div className="flex items-center gap-1.5 px-2.5 py-1 font-medium">
            <span className="w-1.5 h-1.5 rounded-full bg-success-500 shrink-0" />
            <span className="text-gray-600">Scanner Ready</span>
          </div>

          <div className="hidden lg:flex items-center gap-1.5 px-2.5 py-1 font-medium">
            <span className="w-1.5 h-1.5 rounded-full bg-success-500 shrink-0" />
            <span className="text-gray-600">Frappe v15 Live</span>
          </div>
        </div>

        {/* Notifications */}
        <button
          className="w-9 h-9 rounded-lg bg-white border border-gray-200 text-gray-500 hover:text-gray-800 hover:bg-gray-50 transition-colors relative flex items-center justify-center cursor-pointer focus-visible:outline-2 focus-visible:outline-primary-500"
          title="Notifications"
          aria-label="Notifications"
        >
          <Bell className="w-3.5 h-3.5" />
          <span className="w-1.5 h-1.5 bg-error-500 rounded-full absolute top-2 right-2" />
        </button>

        {/* User Profile Button & Dropdown */}
        <div className="relative" ref={dropdownRef}>
          <button
            onClick={() => setIsDropdownOpen(!isDropdownOpen)}
            className={`flex items-center gap-2 h-9 px-2.5 rounded-lg border text-xs font-medium transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-primary-500 ${
              isDropdownOpen
                ? 'bg-gray-50 border-gray-300 text-gray-900'
                : 'bg-white hover:bg-gray-50 border-gray-200 text-gray-700'
            }`}
          >
            <div className="w-5 h-5 rounded-full bg-gray-900 text-white flex items-center justify-center font-semibold text-[10px] shrink-0">
              {user ? user[0].toUpperCase() : 'A'}
            </div>
            <span className="hidden sm:inline font-medium text-gray-800 truncate max-w-[100px]">
              {user || 'Admin'}
            </span>
            <ChevronDown className={`w-3 h-3 text-gray-400 transition-transform duration-150 ${isDropdownOpen ? 'rotate-180' : ''}`} />
          </button>

          {/* Minimal Popover Menu */}
          {isDropdownOpen && (
            <div className="absolute right-0 top-full mt-1.5 w-64 bg-white rounded-lg shadow-lg border border-gray-200 z-50 overflow-hidden divide-y divide-gray-100 text-left animate-in fade-in zoom-in-95 duration-100">
              {/* User Identity */}
              <div className="p-3">
                <p className="font-semibold text-xs text-gray-900 truncate">
                  {user || 'Administrator'}
                </p>
                <p className="text-[11px] text-gray-500 font-mono truncate mt-0.5">
                  admin@karishmafootwear.com
                </p>
                <div className="flex items-center gap-1.5 mt-2 text-[10px] text-success-700 font-medium">
                  <span className="w-1.5 h-1.5 rounded-full bg-success-500" />
                  <span>Frappe v15 Authenticated</span>
                </div>
              </div>

              {/* Godown & Role Scope */}
              <div className="px-3 py-2 bg-gray-50 text-[11px] space-y-1">
                <div className="flex items-center justify-between">
                  <span className="text-gray-500">Active Godown</span>
                  <span className="font-medium text-gray-800">Central Godown</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-gray-500">Access Level</span>
                  <span className="font-medium text-gray-800">System Admin</span>
                </div>
              </div>

              {/* Actions */}
              <div className="p-1">
                <button
                  onClick={() => {
                    setIsDropdownOpen(false);
                    setIsClearanceModalOpen(true);
                  }}
                  className="w-full flex items-center gap-2 px-2.5 py-1.5 rounded-md text-xs font-medium text-gray-700 hover:bg-gray-100 transition-colors text-left cursor-pointer"
                >
                  <Shield className="w-3.5 h-3.5 text-gray-400 shrink-0" />
                  <span>Roles & Clearance</span>
                </button>

                <a
                  href="http://192.168.29.171:8000/app/user"
                  target="_blank"
                  rel="noreferrer"
                  onClick={() => setIsDropdownOpen(false)}
                  className="w-full flex items-center justify-between px-2.5 py-1.5 rounded-md text-xs font-medium text-gray-700 hover:bg-gray-100 transition-colors text-left cursor-pointer"
                >
                  <div className="flex items-center gap-2">
                    <Warehouse className="w-3.5 h-3.5 text-gray-400 shrink-0" />
                    <span>Frappe Desk Admin</span>
                  </div>
                  <ExternalLink className="w-3 h-3 text-gray-400" />
                </a>
              </div>

              {/* Logout */}
              <div className="p-1">
                <button
                  onClick={handleLogout}
                  className="w-full flex items-center gap-2 px-2.5 py-1.5 rounded-md text-xs font-medium text-error-600 hover:bg-error-50 transition-colors text-left cursor-pointer"
                >
                  <LogOut className="w-3.5 h-3.5 text-error-500 shrink-0" />
                  <span>Sign Out</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {isClearanceModalOpen && (
        <UserProfileModal onClose={() => setIsClearanceModalOpen(false)} />
      )}
    </header>
  );
};

export default Header;
