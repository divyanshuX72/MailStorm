/**
 * SMTP Management Page
 * Provider presets, inline validation, credential test connection, and secure password handling
 */

import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { smtpApi } from '@/services/data.service';
import { Modal } from '@/components/ui/Modal';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import type { SmtpAccount } from '@/types';
import {
  Plus,
  Server,
  Trash2,
  Edit,
  TestTube,
  Star,
  StarOff,
  Power,
  PowerOff,
  Loader2,
  Mail,
  Eye,
  EyeOff,
  CheckCircle2,
  AlertCircle,
  PlugZap,
} from 'lucide-react';

const PROVIDER_PRESETS: Record<string, { host: string; port: number; encryption: 'TLS' | 'SSL' | 'NONE' }> = {
  GMAIL: { host: 'smtp.gmail.com', port: 587, encryption: 'TLS' },
  OFFICE365: { host: 'smtp.office365.com', port: 587, encryption: 'TLS' },
  OUTLOOK: { host: 'smtp.office365.com', port: 587, encryption: 'TLS' },
  YAHOO: { host: 'smtp.mail.yahoo.com', port: 465, encryption: 'SSL' },
  ZOHO: { host: 'smtp.zoho.com', port: 465, encryption: 'SSL' },
  CUSTOM: { host: '', port: 587, encryption: 'TLS' },
};

const PROVIDER_COLORS: Record<string, string> = {
  GMAIL: '#EA4335',
  OUTLOOK: '#0078D4',
  OFFICE365: '#0078D4',
  YAHOO: '#6001D2',
  ZOHO: '#C8202B',
  CUSTOM: 'hsl(var(--muted-foreground))',
};

const PROVIDER_LABELS: Record<string, string> = {
  GMAIL: 'Gmail',
  OFFICE365: 'Outlook / Microsoft 365',
  OUTLOOK: 'Outlook / Microsoft 365',
  YAHOO: 'Yahoo',
  ZOHO: 'Zoho',
  CUSTOM: 'Custom',
};

export default function SmtpPage() {
  const queryClient = useQueryClient();
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<SmtpAccount | null>(null);
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const [testingId, setTestingId] = useState<string | null>(null);
  const [testEmail, setTestEmail] = useState('');
  const [testModalError, setTestModalError] = useState<string | null>(null);
  const [verifyingCardId, setVerifyingCardId] = useState<string | null>(null);
  const [cardTestResults, setCardTestResults] = useState<
    Record<string, { success: boolean; message: string; responseTime?: number }>
  >({});
  const [showPassword, setShowPassword] = useState(false);
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});
  const [connectionStatus, setConnectionStatus] = useState<{
    success: boolean;
    message: string;
  } | null>(null);

  const [form, setForm] = useState({
    name: '',
    host: 'smtp.gmail.com',
    port: 587,
    username: '',
    password: '',
    encryption: 'TLS' as 'TLS' | 'SSL' | 'NONE',
    fromEmail: '',
    fromName: '',
    provider: 'GMAIL',
    maxPerHour: 100,
    maxPerDay: 2000,
  });

  const { data: accounts, isLoading } = useQuery({
    queryKey: ['smtp-accounts'],
    queryFn: async () => {
      const res = await smtpApi.getAll();
      return res.data.data as SmtpAccount[];
    },
  });

  const createMutation = useMutation({
    mutationFn: (data: Record<string, unknown>) =>
      editingId ? smtpApi.update(editingId, data) : smtpApi.create(data),
    onSuccess: (_res, _vars) => {
      if (editingId) {
        setCardTestResults((prev) => {
          const next = { ...prev };
          delete next[editingId];
          return next;
        });
      }
      queryClient.invalidateQueries({ queryKey: ['smtp-accounts'] });
      toast.success(editingId ? 'SMTP account updated' : 'SMTP account created');
      resetForm();
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || 'Failed to save SMTP account');
    },
  });

  const verifyConnectionMutation = useMutation({
    mutationFn: (payload: {
      host: string;
      port: number;
      username: string;
      password?: string;
      encryption: string;
      smtpId?: string;
    }) => smtpApi.testCredentials(payload),
    onSuccess: (res, variables) => {
      const result = res.data.data;
      const timingSuffix =
        result?.responseTime !== undefined ? ` (${result.responseTime}ms)` : '';
      if (result?.success) {
        const msg = `${result.message || 'SMTP connection and authentication succeeded.'}${timingSuffix}`;
        setConnectionStatus({
          success: true,
          message: msg,
        });
        if (variables.smtpId) {
          setCardTestResults((prev) => ({
            ...prev,
            [variables.smtpId!]: {
              success: true,
              message: result.message || 'SMTP connection verified.',
              responseTime: result.responseTime,
            },
          }));
        }
        toast.success(`SMTP connection verified${timingSuffix}`);
      } else {
        const msg = result?.message || 'SMTP authentication failed.';
        setConnectionStatus({
          success: false,
          message: msg,
        });
        if (variables.smtpId) {
          setCardTestResults((prev) => ({
            ...prev,
            [variables.smtpId!]: {
              success: false,
              message: msg,
              responseTime: result?.responseTime,
            },
          }));
        }
        queryClient.invalidateQueries({ queryKey: ['notifications'] });
        toast.error(msg);
      }
    },
    onError: (error: any, variables) => {
      const message =
        error.response?.data?.message ||
        error.message ||
        'Unable to reach SMTP verification endpoint';
      setConnectionStatus({ success: false, message });
      if (variables?.smtpId) {
        setCardTestResults((prev) => ({
          ...prev,
          [variables.smtpId!]: { success: false, message },
        }));
      }
      queryClient.invalidateQueries({ queryKey: ['notifications'] });
      toast.error(message);
    },
  });

  const verifySavedMutation = useMutation({
    mutationFn: (id: string) => smtpApi.verifySaved(id),
    onMutate: (id) => {
      setVerifyingCardId(id);
    },
    onSuccess: (res, id) => {
      const result = res.data.data;
      if (result?.success) {
        setCardTestResults((prev) => ({
          ...prev,
          [id]: {
            success: true,
            message: result.message || 'SMTP connection verified.',
            responseTime: result.responseTime,
          },
        }));
        const timing =
          result.responseTime !== undefined ? ` (${result.responseTime}ms)` : '';
        toast.success(`SMTP connected${timing}`);
      } else {
        const msg = result?.message || 'SMTP connection test failed.';
        setCardTestResults((prev) => ({
          ...prev,
          [id]: {
            success: false,
            message: msg,
            responseTime: result?.responseTime,
          },
        }));
        queryClient.invalidateQueries({ queryKey: ['notifications'] });
        toast.error(msg);
      }
      setVerifyingCardId(null);
    },
    onError: (error: any, id) => {
      const msg =
        error.response?.data?.message ||
        error.message ||
        'Could not test SMTP connection.';
      setCardTestResults((prev) => ({
        ...prev,
        [id]: { success: false, message: msg },
      }));
      queryClient.invalidateQueries({ queryKey: ['notifications'] });
      toast.error(msg);
      setVerifyingCardId(null);
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => smtpApi.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['smtp-accounts'] });
      toast.success('SMTP account deleted');
      setDeleteTarget(null);
      setDeleteError(null);
    },
    onError: (error: any) => {
      const msg = error.response?.data?.message || 'Failed to delete SMTP account';
      setDeleteError(msg);
      toast.error(msg);
    },
  });

  const toggleMutation = useMutation({
    mutationFn: (id: string) => smtpApi.toggleEnabled(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['smtp-accounts'] }),
    onError: (error: any) => toast.error(error.response?.data?.message || 'Failed to update status'),
  });

  const defaultMutation = useMutation({
    mutationFn: (id: string) => smtpApi.setDefault(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['smtp-accounts'] });
      toast.success('Default status updated');
    },
    onError: (error: any) => toast.error(error.response?.data?.message || 'Failed to update default status'),
  });

  const testMutation = useMutation({
    mutationFn: ({ id, email }: { id: string; email: string }) => smtpApi.test(id, email),
    onSuccess: (res, variables) => {
      const result = res.data.data;
      if (result?.success) {
        setCardTestResults((prev) => ({
          ...prev,
          [variables.id]: {
            success: true,
            message: result.message || `Test email sent to ${variables.email}.`,
            responseTime: result.responseTime,
          },
        }));
        toast.success(result.message || 'Test email sent!');
        setTestModalError(null);
        setTestingId(null);
      } else {
        const msg = result?.message || 'Test email failed';
        setTestModalError(msg);
        setCardTestResults((prev) => ({
          ...prev,
          [variables.id]: {
            success: false,
            message: msg,
            responseTime: result?.responseTime,
          },
        }));
        queryClient.invalidateQueries({ queryKey: ['notifications'] });
        toast.error(msg);
      }
    },
    onError: (error: any, variables) => {
      const msg =
        error.response?.data?.message ||
        error.message ||
        'Test email failed — check SMTP credentials and host/port.';
      setTestModalError(msg);
      if (variables?.id) {
        setCardTestResults((prev) => ({
          ...prev,
          [variables.id]: { success: false, message: msg },
        }));
      }
      queryClient.invalidateQueries({ queryKey: ['notifications'] });
      toast.error(msg);
    },
  });

  const resetForm = () => {
    setForm({
      name: '',
      host: 'smtp.gmail.com',
      port: 587,
      username: '',
      password: '',
      encryption: 'TLS',
      fromEmail: '',
      fromName: '',
      provider: 'GMAIL',
      maxPerHour: 100,
      maxPerDay: 2000,
    });
    setFormErrors({});
    setConnectionStatus(null);
    setShowPassword(false);
    setShowForm(false);
    setEditingId(null);
  };

  const handleProviderChange = (provider: string) => {
    const preset = PROVIDER_PRESETS[provider] || PROVIDER_PRESETS.CUSTOM;
    setConnectionStatus(null);
    setForm((prev) => ({
      ...prev,
      provider,
      host: preset.host,
      port: preset.port,
      encryption: preset.encryption,
    }));
  };

  const handleEdit = (smtp: SmtpAccount) => {
    setForm({
      name: smtp.name,
      host: smtp.host,
      port: smtp.port,
      username: smtp.username,
      password: '',
      encryption: smtp.encryption,
      fromEmail: smtp.fromEmail,
      fromName: smtp.fromName,
      provider: smtp.provider === 'OUTLOOK' ? 'OFFICE365' : smtp.provider,
      maxPerHour: smtp.maxPerHour,
      maxPerDay: smtp.maxPerDay,
    });
    setFormErrors({});
    setConnectionStatus(null);
    setShowPassword(false);
    setEditingId(smtp.id);
    setShowForm(true);
  };

  const validateFields = (forTestOnly = false): boolean => {
    const errors: Record<string, string> = {};
    if (!forTestOnly) {
      if (!form.name.trim()) errors.name = 'Account Name is required';
      if (!form.fromName.trim()) errors.fromName = 'From Name is required';
      if (!form.fromEmail.trim()) {
        errors.fromEmail = 'From Email is required';
      } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.fromEmail.trim())) {
        errors.fromEmail = 'Enter a valid email address';
      }
    }
    if (!form.host.trim()) errors.host = 'SMTP Host is required';
    const portNum = Number(form.port);
    if (!Number.isInteger(portNum) || portNum < 1 || portNum > 65535) {
      errors.port = 'Port must be between 1 and 65535';
    }
    if (!form.username.trim()) errors.username = 'Username is required';
    if (!editingId && !form.password) errors.password = 'Password is required';

    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleTestConnection = () => {
    setConnectionStatus(null);
    if (!validateFields(true)) return;
    verifyConnectionMutation.mutate({
      host: form.host.trim(),
      port: Number(form.port),
      username: form.username.trim(),
      password: form.password || undefined,
      encryption: form.encryption,
      smtpId: editingId || undefined,
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateFields(false)) return;
    const payload: Record<string, unknown> = {
      name: form.name.trim(),
      host: form.host.trim(),
      port: Number(form.port),
      username: form.username.trim(),
      encryption: form.encryption,
      fromEmail: form.fromEmail.trim(),
      fromName: form.fromName.trim(),
      provider: form.provider,
      maxPerHour: Number(form.maxPerHour),
      maxPerDay: Number(form.maxPerDay),
    };
    if (form.password) {
      payload.password = form.password;
    }
    createMutation.mutate(payload);
  };

  const inputClass =
    'h-10 w-full rounded-xl border border-[hsl(var(--border))] bg-[hsl(var(--secondary))] px-3 text-sm text-[hsl(var(--foreground))] outline-none transition-all focus:border-[hsl(var(--primary))] focus:ring-2 focus:ring-[hsl(var(--primary)/0.2)]';
  const labelClass = 'mb-1 block text-sm font-medium text-[hsl(var(--foreground))]';
  const helpClass = 'mt-1 text-xs leading-relaxed text-[hsl(var(--muted-foreground))]';
  const errorClass = 'mt-1 text-xs text-[hsl(var(--destructive))]';

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-[hsl(var(--foreground))]">SMTP Accounts</h1>
          <p className="mt-1 text-sm text-[hsl(var(--muted-foreground))]">Manage your email sending servers</p>
        </div>
        <button
          type="button"
          onClick={() => {
            resetForm();
            setShowForm(true);
          }}
          className="flex items-center gap-2 rounded-xl gradient-primary px-4 py-2.5 text-sm font-medium text-white shadow-lg shadow-[hsl(var(--primary)/0.3)] transition-all hover:opacity-90"
        >
          <Plus className="h-4 w-4" /> Add SMTP
        </button>
      </div>

      {/* SMTP Cards */}
      {isLoading ? (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="skeleton h-48 rounded-2xl" />
          ))}
        </div>
      ) : accounts && accounts.length > 0 ? (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {accounts.map((smtp, index) => (
            <motion.div
              key={smtp.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.05 }}
              className="card-hover rounded-2xl border border-[hsl(var(--border))] bg-[hsl(var(--card))] p-5"
            >
              <div className="mb-3 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div
                    className="flex h-10 w-10 items-center justify-center rounded-xl"
                    style={{ backgroundColor: `${PROVIDER_COLORS[smtp.provider] || PROVIDER_COLORS.CUSTOM}15` }}
                  >
                    <Server
                      className="h-5 w-5"
                      style={{ color: PROVIDER_COLORS[smtp.provider] || PROVIDER_COLORS.CUSTOM }}
                    />
                  </div>
                  <div>
                    <h3 className="font-semibold text-[hsl(var(--foreground))]">{smtp.name}</h3>
                    <p className="text-xs text-[hsl(var(--muted-foreground))]">
                      {PROVIDER_LABELS[smtp.provider] || smtp.provider}
                    </p>
                  </div>
                </div>
                <div className="flex flex-wrap items-center justify-end gap-1">
                  {smtp.isDefault && <span className="badge-info rounded-md px-2 py-0.5 text-xs">Default</span>}
                  {cardTestResults[smtp.id] && (
                    <span
                      className={`rounded-md px-2 py-0.5 text-xs ${
                        cardTestResults[smtp.id].success ? 'badge-success' : 'badge-error'
                      }`}
                    >
                      {cardTestResults[smtp.id].success ? 'Connected' : 'Failed'}
                    </span>
                  )}
                  <span className={`rounded-md px-2 py-0.5 text-xs ${smtp.isEnabled ? 'badge-success' : 'badge-error'}`}>
                    {smtp.isEnabled ? 'Active' : 'Disabled'}
                  </span>
                </div>
              </div>

              <div className="mb-4 space-y-1.5 text-xs text-[hsl(var(--muted-foreground))]">
                <p>
                  <span className="font-medium">Host:</span> {smtp.host}:{smtp.port} ({smtp.encryption})
                </p>
                <p>
                  <span className="font-medium">From:</span> {smtp.fromEmail}
                </p>
                <p>
                  <span className="font-medium">Today:</span> {smtp.sentToday}/{smtp.maxPerDay} emails
                </p>
              </div>

              {cardTestResults[smtp.id] && (
                <div
                  role="status"
                  className={`mb-3 flex items-start gap-2 rounded-xl border p-2.5 text-xs leading-relaxed ${
                    cardTestResults[smtp.id].success
                      ? 'border-[hsl(var(--success)/0.35)] bg-[hsl(var(--success)/0.08)] text-[hsl(var(--success))]'
                      : 'border-[hsl(var(--destructive)/0.35)] bg-[hsl(var(--destructive)/0.08)] text-[hsl(var(--destructive))]'
                  }`}
                >
                  {cardTestResults[smtp.id].success ? (
                    <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                  ) : (
                    <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                  )}
                  <span>
                    {cardTestResults[smtp.id].message}
                    {cardTestResults[smtp.id].responseTime !== undefined && (
                      <span className="ml-1 opacity-80">
                        ({cardTestResults[smtp.id].responseTime}ms)
                      </span>
                    )}
                  </span>
                </div>
              )}

              <div className="flex flex-wrap items-center gap-1.5 border-t border-[hsl(var(--border))] pt-3">
                <button
                  type="button"
                  onClick={() => verifySavedMutation.mutate(smtp.id)}
                  disabled={verifyingCardId === smtp.id}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-[hsl(var(--primary)/0.35)] bg-[hsl(var(--primary)/0.08)] px-2.5 py-1.5 text-xs font-medium text-[hsl(var(--primary))] transition-colors hover:bg-[hsl(var(--primary)/0.15)] disabled:opacity-50"
                  title="Verify SMTP host, port & credentials"
                >
                  {verifyingCardId === smtp.id ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <PlugZap className="h-3.5 w-3.5" />
                  )}
                  Test Connection
                </button>
                <button
                  type="button"
                  onClick={() => handleEdit(smtp)}
                  className="rounded-lg p-1.5 text-[hsl(var(--muted-foreground))] transition-colors hover:bg-[hsl(var(--secondary))] hover:text-[hsl(var(--foreground))]"
                  title="Edit"
                >
                  <Edit className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setTestingId(smtp.id);
                    setTestEmail('');
                    setTestModalError(null);
                  }}
                  className="rounded-lg p-1.5 text-[hsl(var(--muted-foreground))] transition-colors hover:bg-[hsl(var(--secondary))] hover:text-[hsl(var(--foreground))]"
                  title="Send Test Email"
                >
                  <TestTube className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => defaultMutation.mutate(smtp.id)}
                  className="rounded-lg p-1.5 text-[hsl(var(--muted-foreground))] transition-colors hover:bg-[hsl(var(--secondary))] hover:text-[hsl(var(--warning))]"
                  title="Set Default"
                >
                  {smtp.isDefault ? (
                    <Star className="h-4 w-4 fill-current text-[hsl(var(--warning))]" />
                  ) : (
                    <StarOff className="h-4 w-4" />
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => toggleMutation.mutate(smtp.id)}
                  className="rounded-lg p-1.5 text-[hsl(var(--muted-foreground))] transition-colors hover:bg-[hsl(var(--secondary))]"
                  title="Toggle"
                >
                  {smtp.isEnabled ? <PowerOff className="h-4 w-4" /> : <Power className="h-4 w-4" />}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setDeleteError(null);
                    setDeleteTarget(smtp);
                  }}
                  className="rounded-lg p-1.5 text-[hsl(var(--muted-foreground))] transition-colors hover:bg-[hsl(var(--destructive)/0.1)] hover:text-[hsl(var(--destructive))]"
                  title="Delete"
                  aria-label={`Delete ${smtp.name}`}
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </motion.div>
          ))}
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-[hsl(var(--border))] py-16">
          <Server className="mb-3 h-12 w-12 text-[hsl(var(--muted-foreground)/0.3)]" />
          <p className="text-sm font-medium text-[hsl(var(--muted-foreground))]">No SMTP accounts</p>
          <p className="mb-4 text-xs text-[hsl(var(--muted-foreground)/0.7)]">Add your first SMTP server to start sending</p>
          <button
            type="button"
            onClick={() => {
              resetForm();
              setShowForm(true);
            }}
            className="flex items-center gap-2 rounded-xl gradient-primary px-4 py-2 text-sm font-medium text-white"
          >
            <Plus className="h-4 w-4" /> Add SMTP
          </button>
        </div>
      )}

      {/* Add/Edit Form Modal */}
      <Modal
        isOpen={showForm}
        onClose={resetForm}
        title={`${editingId ? 'Edit' : 'Add'} SMTP Account`}
        maxWidth="max-w-xl"
      >
        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          <div>
            <label htmlFor="smtp-provider" className={labelClass}>
              Provider
            </label>
            <select
              id="smtp-provider"
              value={form.provider}
              onChange={(e) => handleProviderChange(e.target.value)}
              className={inputClass}
            >
              <option value="GMAIL">Gmail</option>
              <option value="OFFICE365">Outlook / Microsoft 365</option>
              <option value="YAHOO">Yahoo</option>
              <option value="ZOHO">Zoho</option>
              <option value="CUSTOM">Custom</option>
            </select>
            <p className={helpClass}>
              Prefills host, port, and encryption (still editable).
            </p>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label htmlFor="smtp-name" className={labelClass}>
                Account Name <span className="text-[hsl(var(--destructive))]">*</span>
              </label>
              <input
                id="smtp-name"
                value={form.name}
                onChange={(e) => {
                  setForm((p) => ({ ...p, name: e.target.value }));
                  setFormErrors((err) => ({ ...err, name: '' }));
                }}
                className={inputClass}
                placeholder="Business Gmail"
                required
              />
              {formErrors.name && <p className={errorClass}>{formErrors.name}</p>}
              <p className={helpClass}>Label shown in your dashboard, e.g. Business Gmail.</p>
            </div>
            <div>
              <label htmlFor="smtp-from-name" className={labelClass}>
                From Name <span className="text-[hsl(var(--destructive))]">*</span>
              </label>
              <input
                id="smtp-from-name"
                value={form.fromName}
                onChange={(e) => {
                  setForm((p) => ({ ...p, fromName: e.target.value }));
                  setFormErrors((err) => ({ ...err, fromName: '' }));
                }}
                className={inputClass}
                placeholder="TechDwar Team"
                required
              />
              {formErrors.fromName && <p className={errorClass}>{formErrors.fromName}</p>}
              <p className={helpClass}>Sender name shown in recipient inboxes.</p>
            </div>
          </div>

          <div>
            <label htmlFor="smtp-from-email" className={labelClass}>
              From Email <span className="text-[hsl(var(--destructive))]">*</span>
            </label>
            <input
              id="smtp-from-email"
              type="email"
              value={form.fromEmail}
              onChange={(e) => {
                setForm((p) => ({ ...p, fromEmail: e.target.value }));
                setFormErrors((err) => ({ ...err, fromEmail: '' }));
              }}
              className={inputClass}
              placeholder="team@yourdomain.com"
              required
            />
            {formErrors.fromEmail && <p className={errorClass}>{formErrors.fromEmail}</p>}
            <p className={helpClass}>Email address used to send messages.</p>
          </div>

          <div>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <div className="sm:col-span-2">
                <label htmlFor="smtp-host" className={labelClass}>
                  SMTP Host <span className="text-[hsl(var(--destructive))]">*</span>
                </label>
                <input
                  id="smtp-host"
                  value={form.host}
                  onChange={(e) => {
                    setForm((p) => ({ ...p, host: e.target.value }));
                    setFormErrors((err) => ({ ...err, host: '' }));
                    setConnectionStatus(null);
                  }}
                  className={inputClass}
                  placeholder="smtp.gmail.com"
                  required
                />
                {formErrors.host && <p className={errorClass}>{formErrors.host}</p>}
              </div>
              <div>
                <label htmlFor="smtp-port" className={labelClass}>
                  Port <span className="text-[hsl(var(--destructive))]">*</span>
                </label>
                <input
                  id="smtp-port"
                  type="number"
                  min={1}
                  max={65535}
                  value={form.port}
                  onChange={(e) => {
                    setForm((p) => ({ ...p, port: Number(e.target.value) }));
                    setFormErrors((err) => ({ ...err, port: '' }));
                    setConnectionStatus(null);
                  }}
                  className={inputClass}
                  required
                />
                {formErrors.port && <p className={errorClass}>{formErrors.port}</p>}
              </div>
            </div>
            <p className={helpClass}>Your email provider&apos;s SMTP server settings.</p>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label htmlFor="smtp-username" className={labelClass}>
                Username <span className="text-[hsl(var(--destructive))]">*</span>
              </label>
              <input
                id="smtp-username"
                autoComplete="username"
                value={form.username}
                onChange={(e) => {
                  setForm((p) => ({ ...p, username: e.target.value }));
                  setFormErrors((err) => ({ ...err, username: '' }));
                  setConnectionStatus(null);
                }}
                className={inputClass}
                placeholder="you@gmail.com"
                required
              />
              {formErrors.username && <p className={errorClass}>{formErrors.username}</p>}
              <p className={helpClass}>Usually your full email address.</p>
            </div>
            <div>
              <label htmlFor="smtp-password" className={labelClass}>
                Password {!editingId && <span className="text-[hsl(var(--destructive))]">*</span>}
              </label>
              <div className="relative">
                <input
                  id="smtp-password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="new-password"
                  value={form.password}
                  onChange={(e) => {
                    setForm((p) => ({ ...p, password: e.target.value }));
                    setFormErrors((err) => ({ ...err, password: '' }));
                    setConnectionStatus(null);
                  }}
                  className={`${inputClass} pr-10`}
                  placeholder={editingId ? 'Leave blank to keep existing' : 'Enter SMTP / App password'}
                  required={!editingId}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-md p-1 text-[hsl(var(--muted-foreground))] hover:text-[hsl(var(--foreground))]"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
              {formErrors.password && <p className={errorClass}>{formErrors.password}</p>}
              <p className={helpClass}>
                SMTP or app password (regular login may not work).
              </p>
            </div>
          </div>

          <div>
            <label htmlFor="smtp-encryption" className={labelClass}>
              Encryption
            </label>
            <select
              id="smtp-encryption"
              value={form.encryption}
              onChange={(e) => {
                setForm((p) => ({ ...p, encryption: e.target.value as 'TLS' | 'SSL' | 'NONE' }));
                setConnectionStatus(null);
              }}
              className={inputClass}
            >
              <option value="TLS">TLS (STARTTLS — Port 587)</option>
              <option value="SSL">SSL (Direct TLS/SSL — Port 465)</option>
              <option value="NONE">None (Unencrypted — Port 25)</option>
            </select>
            <p className={helpClass}>
              TLS uses port 587; SSL uses port 465; None uses port 25.
            </p>
          </div>

          {connectionStatus && (
            <div
              role="status"
              className={`flex items-start gap-2.5 rounded-xl border p-3 text-xs ${
                connectionStatus.success
                  ? 'border-[hsl(var(--success)/0.4)] bg-[hsl(var(--success)/0.1)] text-[hsl(var(--success))]'
                  : 'border-[hsl(var(--destructive)/0.4)] bg-[hsl(var(--destructive)/0.1)] text-[hsl(var(--destructive))]'
              }`}
            >
              {connectionStatus.success ? (
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
              ) : (
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              )}
              <span>{connectionStatus.message}</span>
            </div>
          )}

          <div className="mt-4 flex flex-col-reverse gap-2.5 border-t border-[hsl(var(--border))] pt-4 sm:flex-row">
            <button
              type="button"
              onClick={resetForm}
              className="rounded-xl border border-[hsl(var(--border))] px-4 py-2.5 text-sm font-medium text-[hsl(var(--foreground))] hover:bg-[hsl(var(--secondary))]"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleTestConnection}
              disabled={verifyConnectionMutation.isPending}
              className="flex items-center justify-center gap-2 rounded-xl border border-[hsl(var(--primary)/0.4)] bg-[hsl(var(--primary)/0.1)] px-4 py-2.5 text-sm font-medium text-[hsl(var(--primary))] hover:bg-[hsl(var(--primary)/0.15)] disabled:opacity-50"
            >
              {verifyConnectionMutation.isPending ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <TestTube className="h-4 w-4" />
              )}
              Test Connection
            </button>
            <button
              type="submit"
              disabled={createMutation.isPending}
              className="flex flex-1 items-center justify-center rounded-xl gradient-primary px-4 py-2.5 text-sm font-medium text-white hover:opacity-90 disabled:opacity-50"
            >
              {createMutation.isPending ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : editingId ? (
                'Update Account'
              ) : (
                'Save Account'
              )}
            </button>
          </div>
        </form>
      </Modal>

      {/* Test SMTP Modal */}
      <Modal
        isOpen={!!testingId}
        onClose={() => {
          setTestingId(null);
          setTestModalError(null);
        }}
        title="Send Test Email"
        maxWidth="max-w-sm"
      >
        <div className="mb-4 space-y-3">
          <div>
            <label htmlFor="smtp-test-email" className={labelClass}>
              Send test email to
            </label>
            <div className="relative">
              <Mail className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[hsl(var(--muted-foreground))]" />
              <input
                id="smtp-test-email"
                type="email"
                value={testEmail}
                onChange={(e) => {
                  setTestEmail(e.target.value);
                  setTestModalError(null);
                }}
                className="h-10 w-full rounded-xl border border-[hsl(var(--border))] bg-[hsl(var(--secondary))] pl-10 pr-3 text-sm outline-none focus:border-[hsl(var(--primary))]"
                placeholder="test@example.com"
              />
            </div>
          </div>

          {testModalError && (
            <div
              role="alert"
              className="flex items-start gap-2 rounded-xl border border-[hsl(var(--destructive)/0.4)] bg-[hsl(var(--destructive)/0.1)] p-3 text-xs text-[hsl(var(--destructive))]"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{testModalError}</span>
            </div>
          )}
        </div>
        <div className="flex gap-3">
          <button
            type="button"
            onClick={() => {
              setTestingId(null);
              setTestModalError(null);
            }}
            className="flex-1 rounded-xl border border-[hsl(var(--border))] py-2.5 text-sm font-medium hover:bg-[hsl(var(--secondary))]"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={() => {
              setTestModalError(null);
              testMutation.mutate({ id: testingId!, email: testEmail });
            }}
            disabled={!testEmail || testMutation.isPending}
            className="flex flex-1 items-center justify-center rounded-xl gradient-primary py-2.5 text-sm font-medium text-white disabled:opacity-50"
          >
            {testMutation.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Send Test'}
          </button>
        </div>
      </Modal>

      {/* Delete SMTP Confirmation */}
      <ConfirmDialog
        isOpen={!!deleteTarget}
        onClose={() => { setDeleteTarget(null); setDeleteError(null); }}
        onConfirm={() => { if (deleteTarget) deleteMutation.mutate(deleteTarget.id); }}
        title="Delete SMTP account?"
        description={
          <>
            Remove <strong className="text-[hsl(var(--foreground))]">{deleteTarget?.name}</strong> ({deleteTarget?.fromEmail})? Accounts linked to existing campaigns cannot be deleted until those campaigns are removed.
          </>
        }
        confirmLabel="Delete account"
        variant="danger"
        isLoading={deleteMutation.isPending}
        error={deleteError}
      />
    </div>
  );
}
