import { useEffect, useState } from 'react';
import { Shield, Search, X, CheckCircle2, UserCog } from 'lucide-react';
import { supabase } from '../lib/supabase';

interface UserWithRoles {
  user_id: string;
  full_name: string;
  email: string;
  phone?: string | null;
  status: 'active' | 'suspended' | 'inactive';
  last_login?: string | null;
  roles: string[];
}

const ALL_ROLES = [
  'patient',
  'patient_attendant',
  'patient_coordinator',
  'medical_coordinator',
  'hospital_admin',
  'doctor',
  'accommodation_partner',
  'transport_partner',
  'homecare_provider',
  'pharmacy_partner',
  'interpreter',
  'finance_user',
  'support_user',
  'city_ops_manager',
  'super_admin',
  'referral_agent',
];

const DEMO_USERS: UserWithRoles[] = [
  {
    user_id: 'u-1',
    full_name: 'Admin Thamesh',
    email: 'thamesh2.g@gmail.com',
    status: 'active',
    roles: ['super_admin', 'patient_coordinator'],
  },
  {
    user_id: 'u-2',
    full_name: 'Ramesh Nair',
    email: 'ramesh.nair@example.com',
    status: 'active',
    roles: ['patient'],
  },
];

export function UserRoleManagementPanel() {
  const [users, setUsers] = useState<UserWithRoles[]>(DEMO_USERS);
  const [search, setSearch] = useState('');
  const [editingUser, setEditingUser] = useState<UserWithRoles | null>(null);
  const [selectedRoles, setSelectedRoles] = useState<string[]>([]);
  const [msg, setMsg] = useState<string | null>(null);

  useEffect(() => {
    if (!supabase) return;
    supabase.rpc('admin_list_users_with_roles').then(({ data, error }) => {
      if (!error && Array.isArray(data)) {
        setUsers(data as UserWithRoles[]);
      }
    });
  }, []);

  function openRoleEditor(u: UserWithRoles) {
    setEditingUser(u);
    setSelectedRoles(u.roles);
    setMsg(null);
  }

  function toggleRole(roleName: string) {
    setSelectedRoles((prev) =>
      prev.includes(roleName) ? prev.filter((r) => r !== roleName) : [...prev, roleName]
    );
  }

  async function saveRoles() {
    if (!editingUser) return;
    const finalRoles = selectedRoles.length > 0 ? selectedRoles : ['patient'];
    if (supabase && editingUser.user_id.length > 10) {
      const { error } = await supabase.rpc('admin_set_user_roles', {
        p_target_user_id: editingUser.user_id,
        p_role_names: finalRoles,
      });
      if (error) {
        setMsg(error.message);
        return;
      }
    }
    setUsers((prev) =>
      prev.map((u) => (u.user_id === editingUser.user_id ? { ...u, roles: finalRoles } : u))
    );
    setMsg(`Updated roles for ${editingUser.full_name}`);
    setEditingUser(null);
  }

  async function toggleStatus(u: UserWithRoles) {
    const nextStatus = u.status === 'active' ? 'suspended' : 'active';
    if (supabase && u.user_id.length > 10) {
      await supabase.rpc('admin_set_user_status', {
        p_target_user_id: u.user_id,
        p_status: nextStatus,
      });
    }
    setUsers((prev) =>
      prev.map((row) => (row.user_id === u.user_id ? { ...row, status: nextStatus } : row))
    );
  }

  const filtered = users.filter((u) => {
    if (!search.trim()) return true;
    const q = search.toLowerCase();
    return (
      u.full_name.toLowerCase().includes(q) ||
      (u.email ?? '').toLowerCase().includes(q) ||
      u.roles.some((r) => r.toLowerCase().includes(q))
    );
  });

  return (
    <div className="space-y-4">
      <div className="bg-white rounded-2xl border border-slate-200 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
            <UserCog className="w-5 h-5 text-brand-600" />
            Login &amp; Multi-Role Management
          </h2>
          <p className="text-xs text-slate-500">
            Assign one or multiple roles to any user account and control login access.
          </p>
        </div>

        <div className="relative">
          <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search name, email, role..."
            className="rounded-xl border border-slate-300 pl-8 pr-3 py-1.5 text-xs"
          />
        </div>
      </div>

      {msg && (
        <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-3 text-xs text-emerald-800 flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{msg}</span>
        </div>
      )}

      <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-600 border-b border-slate-200">
              <tr>
                <th className="px-4 py-2.5 font-semibold">User</th>
                <th className="px-4 py-2.5 font-semibold">Assigned Roles (Multi-Role)</th>
                <th className="px-4 py-2.5 font-semibold">Status</th>
                <th className="px-4 py-2.5 font-semibold">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map((u) => (
                <tr key={u.user_id}>
                  <td className="px-4 py-3">
                    <p className="font-semibold text-slate-900">{u.full_name}</p>
                    <p className="text-[11px] text-slate-500">{u.email}</p>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex flex-wrap gap-1">
                      {u.roles.map((r) => (
                        <span
                          key={r}
                          className="px-2 py-0.5 rounded-full bg-sky-50 text-sky-800 border border-sky-200 text-[10px] font-semibold"
                        >
                          {r}
                        </span>
                      ))}
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className={`px-2 py-0.5 rounded-full font-medium ${
                        u.status === 'active'
                          ? 'bg-emerald-50 text-emerald-700'
                          : 'bg-red-50 text-red-700'
                      }`}
                    >
                      {u.status}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => openRoleEditor(u)}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-900 text-white font-semibold hover:bg-slate-800"
                      >
                        <Shield className="w-3 h-3" />
                        Manage Roles
                      </button>
                      <button
                        type="button"
                        onClick={() => toggleStatus(u)}
                        className="px-2.5 py-1 rounded-lg border border-slate-300 text-slate-700 font-semibold hover:bg-slate-50"
                      >
                        {u.status === 'active' ? 'Suspend' : 'Activate'}
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Multi-Role Assignment Modal */}
      {editingUser && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4">
          <div className="w-full max-w-lg bg-white rounded-2xl shadow-2xl overflow-hidden">
            <div className="px-5 py-3.5 border-b border-slate-200 flex items-center justify-between">
              <div>
                <p className="text-[11px] font-semibold text-sky-600">{editingUser.email}</p>
                <h3 className="text-sm font-bold text-slate-900">Assign Roles — {editingUser.full_name}</h3>
              </div>
              <button type="button" onClick={() => setEditingUser(null)} className="p-1 rounded-lg hover:bg-slate-100">
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-5 space-y-4 text-xs">
              <p className="text-slate-600">
                Select one or more roles. After signing in on the universal login screen, the user will see all screens matching these roles.
              </p>

              <div className="grid grid-cols-2 gap-2 max-h-72 overflow-y-auto">
                {ALL_ROLES.map((role) => {
                  const checked = selectedRoles.includes(role);
                  return (
                    <label
                      key={role}
                      className={`flex items-center gap-2 p-2.5 rounded-xl border cursor-pointer transition ${
                        checked ? 'bg-brand-50 border-brand-500 text-brand-900 font-semibold' : 'bg-white border-slate-200 text-slate-700'
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => toggleRole(role)}
                      />
                      <span className="truncate">{role}</span>
                    </label>
                  );
                })}
              </div>

              <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setEditingUser(null)}
                  className="px-4 py-2 rounded-xl border border-slate-300 font-semibold text-slate-700"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={saveRoles}
                  className="px-5 py-2 rounded-xl bg-brand-600 text-white font-semibold hover:bg-brand-700"
                >
                  Save Roles
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
