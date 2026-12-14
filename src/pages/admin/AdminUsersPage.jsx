import { useEffect, useState } from 'react';
import { Search } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import StatusBadge from '../../components/shared/StatusBadge';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';
import Pagination from '../../components/ui/Pagination';
import Select from '../../components/ui/Select';
import Table from '../../components/ui/Table';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { changeUserRole, getUsers, toggleUserActive } from '../../services/userService';

export default function AdminUsersPage() {
  const { t } = useTranslation();
  const { user: currentUser } = useAuth();
  const { toast } = useToast();

  const pageSize = 8;
  const [users, setUsers] = useState([]);
  const [meta, setMeta] = useState({ page: 1, limit: pageSize, total: 0, totalPages: 1 });
  const [currentPage, setCurrentPage] = useState(1);
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('all');
  const [loading, setLoading] = useState(true);

  const loadData = () => {
    setLoading(true);
    getUsers({
      search,
      role: roleFilter,
      page: currentPage,
      limit: pageSize,
      paginate: true,
    })
      .then((res) => {
        setUsers(res.items);
        setMeta(res.meta);
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadData();
  }, [search, roleFilter, currentPage]);

  const totalPages = meta.totalPages || 1;
  const totalItems = meta.total || 0;
  const paginatedItems = users;

  const handleRoleChange = async (userId, nextRole) => {
    await changeUserRole(userId, nextRole);
    toast.success(t('common.save'));
    loadData();
  };

  const handleToggleActive = async (userId) => {
    await toggleUserActive(userId);
    toast.success(t('common.save'));
    loadData();
  };

  const columns = [
    {
      key: 'name',
      label: t('auth.name'),
      render: (r) => (
        <div>
          <p className="font-bold text-slate-900">{r.name}</p>
          <p className="text-xs text-slate-500">{r.email}</p>
        </div>
      ),
    },
    { key: 'nim_nip', label: t('auth.nimNip') },
    { key: 'institution', label: t('auth.institution') },
    {
      key: 'role',
      label: t('admin.userRole'),
      render: (r) => (
        <select
          value={r.role}
          disabled={r.id === currentUser?.id}
          onChange={(e) => handleRoleChange(r.id, e.target.value)}
          className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 disabled:opacity-50"
          aria-label={t('admin.userRole')}
        >
          <option value="peserta">{t('roles.peserta')}</option>
          <option value="admin">{t('roles.admin')}</option>
        </select>
      ),
    },
    {
      key: 'is_active',
      label: t('admin.userActive'),
      render: (r) => <StatusBadge status={r.is_active ? 'active' : 'inactive'} />,
    },
    {
      key: 'actions',
      label: t('common.actions'),
      render: (r) => (
        <Button
          size="sm"
          variant={r.is_active ? 'warning' : 'success'}
          disabled={r.id === currentUser?.id}
          onClick={() => handleToggleActive(r.id)}
        >
          {r.is_active ? t('status.inactive') : t('status.active')}
        </Button>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-extrabold text-slate-900">{t('nav.manageUsers')}</h1>

      <div className="grid gap-3 rounded-2xl border border-slate-200 bg-white p-4 sm:grid-cols-12">
        <div className="sm:col-span-8">
          <Input
            leftIcon={Search}
            placeholder={t('common.search')}
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setCurrentPage(1);
            }}
          />
        </div>
        <div className="sm:col-span-4">
          <Select
            value={roleFilter}
            onChange={(e) => {
              setRoleFilter(e.target.value);
              setCurrentPage(1);
            }}
            options={[
              { value: 'all', label: t('common.all') },
              { value: 'admin', label: t('roles.admin') },
              { value: 'peserta', label: t('roles.peserta') },
            ]}
          />
        </div>
      </div>

      <Table columns={columns} data={paginatedItems} loading={loading} />
      <Pagination
        currentPage={currentPage}
        totalPages={totalPages}
        totalItems={totalItems}
        pageSize={pageSize}
        onPageChange={setCurrentPage}
      />
    </div>
  );
}
