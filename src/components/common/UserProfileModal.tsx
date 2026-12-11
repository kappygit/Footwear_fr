import React, { useEffect } from 'react';
import {
  Shield,
  Check,
  LogOut,
  X,
  ExternalLink,
  Warehouse,
  Server,
} from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';

interface UserProfileModalProps {
  onClose: () => void;
}

interface RoleItem {
  name: string;
  scope: string;
}

const ALL_ROLES: RoleItem[] = [
  { name: 'System Manager', scope: 'Full administrative & DocType control' },
  { name: 'Inventory Manager', scope: 'Stock inward/outward & godown transfers' },
  { name: 'Warehouse User', scope: 'Barcode scanner & dispatch logging' },
  { name: 'Sales User', scope: 'Wholesale tax invoices & quotations' },
  { name: 'Finance User', scope: 'Payment receipts & distributor ledgers' },
  { name: 'CRM User', scope: 'Distributor onboarding & lead pipeline' },
];

export const UserProfileModal: React.FC<UserProfileModalProps> = ({ onClose }) => {
  const { user, logout } = useAuth();

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 overflow-y-auto">
      {/* Backdrop */}
      <div
        onClick={onClose}
        className="fixed inset-0 bg-black/30 backdrop-blur-[2px] cursor-pointer"
      />

      {/* Dialog Card */}
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative bg-white rounded-lg shadow-xl max-w-lg w-full p-6 border border-gray-200 z-10 my-auto text-gray-900 animate-in fade-in zoom-in-95 duration-150"
      >
        {/* Header */}
        <div className="flex items-start justify-between pb-4 border-b border-gray-100">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-md bg-gray-100 text-gray-700 flex items-center justify-center border border-gray-200 shrink-0">
              <Shield className="w-4 h-4 text-gray-700" />
            </div>
            <div>
              <h3 className="text-sm font-semibold text-gray-900">Security Clearance & Roles</h3>
              <p className="text-xs text-gray-500">RBAC role matrix and godown access</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-7 h-7 rounded-md text-gray-400 hover:text-gray-600 hover:bg-gray-100 flex items-center justify-center transition-colors cursor-pointer"
            aria-label="Close dialog"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Account Details */}
        <div className="py-4 border-b border-gray-100 space-y-3">
          <div className="flex items-center justify-between text-xs">
            <span className="text-gray-500 font-medium">Logged in as</span>
            <div className="flex items-center gap-2">
              <span className="font-semibold text-gray-900">{user || 'Administrator'}</span>
              <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-gray-100 text-gray-600 border border-gray-200">
                admin@karishmafootwear.com
              </span>
            </div>
          </div>

          <div className="flex items-center justify-between text-xs">
            <span className="text-gray-500 font-medium flex items-center gap-1.5">
              <Server className="w-3.5 h-3.5 text-gray-400" />
              Instance Environment
            </span>
            <div className="flex items-center gap-1.5 text-gray-700 font-mono text-[11px]">
              <span className="w-1.5 h-1.5 rounded-full bg-success-500" />
              <span>Frappe v15 / MariaDB 10.11</span>
            </div>
          </div>

          <div className="flex items-center justify-between text-xs">
            <span className="text-gray-500 font-medium flex items-center gap-1.5">
              <Warehouse className="w-3.5 h-3.5 text-gray-400" />
              Active Godown Context
            </span>
            <span className="font-semibold text-gray-900">
              Central Godown (Ahmedabad)
            </span>
          </div>
        </div>

        {/* Assigned Roles Matrix */}
        <div className="py-4 border-b border-gray-100">
          <p className="text-xs font-semibold text-gray-700 mb-2.5">
            Active System Roles ({ALL_ROLES.length})
          </p>
          <div className="space-y-1.5 max-h-48 overflow-y-auto pr-1">
            {ALL_ROLES.map((role) => (
              <div
                key={role.name}
                className="flex items-center justify-between px-2.5 py-1.5 rounded-md bg-gray-50 border border-gray-100 text-xs"
              >
                <div className="flex items-center gap-2">
                  <div className="w-4 h-4 rounded-full bg-success-100 text-success-700 flex items-center justify-center shrink-0">
                    <Check className="w-2.5 h-2.5" />
                  </div>
                  <span className="font-medium text-gray-900">{role.name}</span>
                </div>
                <span className="text-[11px] text-gray-400 truncate max-w-[200px]">
                  {role.scope}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Action Controls */}
        <div className="pt-4 flex items-center justify-between">
          <a
            href="http://192.168.29.171:8000/app/user"
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-primary-600 hover:text-primary-700 transition-colors"
          >
            <span>Frappe User Desk</span>
            <ExternalLink className="w-3 h-3" />
          </a>

          <div className="flex items-center gap-2">
            <button
              onClick={onClose}
              className="px-3 py-1.5 text-xs font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50 transition-colors cursor-pointer"
            >
              Close
            </button>
            <button
              onClick={async () => {
                onClose();
                await logout();
              }}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-white bg-error-600 rounded-md hover:bg-error-700 transition-colors cursor-pointer"
            >
              <LogOut className="w-3 h-3" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default UserProfileModal;
