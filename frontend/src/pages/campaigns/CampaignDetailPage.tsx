/**
 * Campaign Detail Page — Progress, Recipients, Actions
 */

import { useParams, useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { campaignsApi } from '@/services/data.service';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import { useState, useEffect, useRef } from 'react';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import {
  ArrowLeft, Play, Pause, StopCircle, RotateCcw,
  Send, Users, CheckCircle2, XCircle, AlertTriangle,
  ChevronLeft, ChevronRight, Loader2, Paperclip, Link2, Image as ImageIcon, Copy,
} from 'lucide-react';
import { formatFileSize } from '@/components/ui/FileManagerSection';
import type { StoredFileItem } from '@/types';

export default function CampaignDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [recipientPage, setRecipientPage] = useState(1);
  const [recipientFilter, setRecipientFilter] = useState('');
  const [showCancelConfirm, setShowCancelConfirm] = useState(false);
  const [cancelError, setCancelError] = useState<string | null>(null);
  const tickingRef = useRef(false);

  const { data: campaign, isLoading } = useQuery({
    queryKey: ['campaign', id],
    queryFn: async () => { const res = await campaignsApi.getById(id!); return res.data.data; },
    enabled: !!id,
    refetchInterval: (query) => (query.state.data?.status === 'RUNNING' ? 2000 : false),
  });

  const { data: progressData } = useQuery({
    queryKey: ['campaign-progress', id],
    queryFn: async () => { const res = await campaignsApi.getProgress(id!); return res.data.data; },
    enabled: !!id && campaign?.status === 'RUNNING',
    refetchInterval: campaign?.status === 'RUNNING' ? 2000 : false,
  });

  // Drive batch processing while RUNNING (for Vercel serverless & live updates)
  useEffect(() => {
    if (!id || campaign?.status !== 'RUNNING') return;
    let active = true;

    const runTick = async () => {
      if (!active || tickingRef.current) return;
      tickingRef.current = true;
      try {
        await campaignsApi.tick(id);
        queryClient.invalidateQueries({ queryKey: ['campaign', id] });
        queryClient.invalidateQueries({ queryKey: ['campaign-progress', id] });
        queryClient.invalidateQueries({ queryKey: ['campaign-recipients', id] });
      } catch {
        // Handled on next poll
      } finally {
        tickingRef.current = false;
      }
    };

    void runTick();
    const timer = setInterval(runTick, 2000);
    return () => {
      active = false;
      clearInterval(timer);
    };
  }, [id, campaign?.status, queryClient]);

  const { data: recipientsData } = useQuery({
    queryKey: ['campaign-recipients', id, recipientPage, recipientFilter],
    queryFn: async () => {
      const params: Record<string, string> = { page: String(recipientPage), limit: '20' };
      if (recipientFilter) params.status = recipientFilter;
      const res = await campaignsApi.getRecipients(id!, params);
      return res.data.data;
    },
    enabled: !!id,
  });

  const actionMutation = useMutation({
    mutationFn: (action: string) => {
      switch (action) {
        case 'start': return campaignsApi.start(id!);
        case 'pause': return campaignsApi.pause(id!);
        case 'resume': return campaignsApi.resume(id!);
        case 'cancel': return campaignsApi.cancel(id!);
        case 'retry': return campaignsApi.retryFailed(id!);
        default: throw new Error('Unknown');
      }
    },
    onSuccess: (res, action) => {
      queryClient.invalidateQueries({ queryKey: ['campaign', id] });
      queryClient.invalidateQueries({ queryKey: ['campaign-progress', id] });
      queryClient.invalidateQueries({ queryKey: ['campaign-recipients', id] });
      queryClient.invalidateQueries({ queryKey: ['campaigns'] });
      if (action === 'cancel') {
        setShowCancelConfirm(false);
        setCancelError(null);
      }
      const serverMsg = (res as any)?.data?.message;
      toast.success(serverMsg || `Campaign ${action}ed`);
    },
    onError: (err: any, action) => {
      const msg = err.response?.data?.message || 'Action failed';
      if (action === 'cancel') setCancelError(msg);
      toast.error(msg);
    },
  });

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="skeleton h-8 w-48 rounded-lg" />
        <div className="skeleton h-64 rounded-2xl" />
      </div>
    );
  }

  if (!campaign) {
    return (
      <div className="flex flex-col items-center justify-center py-20">
        <AlertTriangle className="mb-3 h-12 w-12 text-[hsl(var(--warning))]" />
        <p className="text-lg font-medium">Campaign not found</p>
        <button onClick={() => navigate('/campaigns')} className="mt-4 text-sm text-[hsl(var(--primary))] hover:underline">Back to campaigns</button>
      </div>
    );
  }

  const effectiveSent = progressData?.sent ?? campaign.sent;
  const effectiveFailed = progressData?.failed ?? campaign.failed;
  const effectiveStatus = progressData?.status ?? campaign.status;
  const hasRemaining = effectiveSent + effectiveFailed < campaign.totalRecipients;
  const progress = campaign.totalRecipients > 0
    ? Math.min(100, Math.round(((effectiveSent + effectiveFailed) / campaign.totalRecipients) * 100))
    : 0;

  const recipients = recipientsData?.data || [];
  const recipientPagination = recipientsData?.pagination;

  return (
    <div className="space-y-6">
      {/* Back + Title */}
      <div className="flex items-center gap-4">
        <button onClick={() => navigate('/campaigns')} className="flex h-9 w-9 items-center justify-center rounded-xl border border-[hsl(var(--border))] hover:bg-[hsl(var(--secondary))]">
          <ArrowLeft className="h-4 w-4" />
        </button>
        <div className="flex-1">
          <h1 className="text-2xl font-bold text-[hsl(var(--foreground))]">{campaign.name}</h1>
          <p className="text-sm text-[hsl(var(--muted-foreground))]">{campaign.subject}</p>
        </div>
        <div className="flex gap-2">
          {effectiveStatus === 'DRAFT' && (
            <button onClick={() => actionMutation.mutate('start')} disabled={actionMutation.isPending} className="flex items-center gap-2 rounded-xl bg-[hsl(var(--success))] px-4 py-2 text-sm font-medium text-white hover:opacity-90 disabled:opacity-50">
              {actionMutation.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <><Play className="h-4 w-4" /> Start Campaign</>}
            </button>
          )}
          {effectiveStatus === 'RUNNING' && hasRemaining && (
            <button onClick={() => actionMutation.mutate('pause')} disabled={actionMutation.isPending} className="flex items-center gap-2 rounded-xl bg-[hsl(var(--warning))] px-4 py-2 text-sm font-medium text-white hover:opacity-90 disabled:opacity-50"><Pause className="h-4 w-4" /> Pause</button>
          )}
          {effectiveStatus === 'PAUSED' && hasRemaining && (
            <button onClick={() => actionMutation.mutate('resume')} disabled={actionMutation.isPending} className="flex items-center gap-2 rounded-xl bg-[hsl(var(--success))] px-4 py-2 text-sm font-medium text-white hover:opacity-90 disabled:opacity-50"><Play className="h-4 w-4" /> Resume</button>
          )}
          {['RUNNING', 'PAUSED'].includes(effectiveStatus) && hasRemaining && (
            <button type="button" onClick={() => { setCancelError(null); setShowCancelConfirm(true); }} disabled={actionMutation.isPending} className="flex items-center gap-2 rounded-xl bg-[hsl(var(--destructive))] px-4 py-2 text-sm font-medium text-white hover:opacity-90 disabled:opacity-50"><StopCircle className="h-4 w-4" /> Cancel</button>
          )}
          {campaign.failed > 0 && ['COMPLETED', 'FAILED'].includes(campaign.status) && (
            <button onClick={() => actionMutation.mutate('retry')} className="flex items-center gap-2 rounded-xl border border-[hsl(var(--border))] px-4 py-2 text-sm font-medium hover:bg-[hsl(var(--secondary))]"><RotateCcw className="h-4 w-4" /> Retry Failed</button>
          )}
        </div>
      </div>

      {/* Progress Card */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="rounded-2xl border border-[hsl(var(--border))] bg-[hsl(var(--card))] p-6">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-semibold">Campaign Progress</h2>
          <span className={`rounded-lg px-3 py-1 text-sm font-medium ${
            campaign.status === 'COMPLETED' ? 'badge-success' :
            campaign.status === 'RUNNING' ? 'badge-warning' :
            campaign.status === 'FAILED' ? 'badge-error' :
            'bg-[hsl(var(--muted))] text-[hsl(var(--muted-foreground))]'
          }`}>{campaign.status}</span>
        </div>

        {/* Progress Bar */}
        <div className="mb-6">
          <div className="mb-2 flex justify-between text-sm">
            <span className="text-[hsl(var(--muted-foreground))]">{progressData?.sent ?? campaign.sent} of {campaign.totalRecipients} sent</span>
            <span className="font-medium text-[hsl(var(--foreground))]">{progress}%</span>
          </div>
          <div className="h-3 overflow-hidden rounded-full bg-[hsl(var(--secondary))]">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${progress}%` }}
              transition={{ duration: 0.8, ease: 'easeOut' }}
              className="h-full rounded-full gradient-primary"
            />
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-2 gap-4 md:grid-cols-5">
          {[
            { label: 'Total', value: campaign.totalRecipients, icon: Users, color: 'hsl(var(--primary))' },
            { label: 'Sent', value: progressData?.sent ?? campaign.sent, icon: CheckCircle2, color: 'hsl(var(--success))' },
            { label: 'Failed', value: progressData?.failed ?? campaign.failed, icon: XCircle, color: 'hsl(var(--destructive))' },
            { label: 'Opened', value: campaign.opened || 0, icon: Send, color: 'hsl(var(--accent))' },
            { label: 'Bounced', value: campaign.bounced || 0, icon: AlertTriangle, color: 'hsl(var(--warning))' },
          ].map(stat => (
            <div key={stat.label} className="rounded-xl bg-[hsl(var(--secondary)/0.5)] p-4 text-center">
              <stat.icon className="mx-auto mb-1.5 h-5 w-5" style={{ color: stat.color }} />
              <p className="text-xl font-bold text-[hsl(var(--foreground))]">{stat.value}</p>
              <p className="text-xs text-[hsl(var(--muted-foreground))]">{stat.label}</p>
            </div>
          ))}
        </div>
      </motion.div>

      {/* Campaign Details */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="rounded-2xl border border-[hsl(var(--border))] bg-[hsl(var(--card))] p-6">
        <h2 className="mb-4 text-lg font-semibold">Details</h2>
        <div className="grid grid-cols-1 gap-4 text-sm md:grid-cols-2 lg:grid-cols-3">
          {[
            { label: 'Template', value: campaign.template?.name || '—' },
            { label: 'SMTP', value: campaign.smtpAccount ? `${campaign.smtpAccount.name} (${campaign.smtpAccount.provider})` : '—' },
            { label: 'Contact Group', value: campaign.contactGroup || '—' },
            { label: 'Batch Size', value: campaign.batchSize },
            { label: 'Delay', value: `${campaign.delayMs}ms` },
            { label: 'Created', value: new Date(campaign.createdAt).toLocaleString() },
            { label: 'Started', value: campaign.startedAt ? new Date(campaign.startedAt).toLocaleString() : '—' },
            { label: 'Completed', value: campaign.completedAt ? new Date(campaign.completedAt).toLocaleString() : '—' },
          ].map(item => (
            <div key={item.label}>
              <p className="text-[hsl(var(--muted-foreground))]">{item.label}</p>
              <p className="font-medium text-[hsl(var(--foreground))]">{item.value}</p>
            </div>
          ))}
        </div>
      </motion.div>

      {/* Files & Delivery */}
      {(() => {
        const combined = new Map<string, StoredFileItem>();
        for (const f of campaign.template?.storedFiles || []) combined.set(f.id, f);
        for (const f of campaign.storedFiles || []) combined.set(f.id, f);
        const files = Array.from(combined.values());
        if (files.length === 0) return null;

        return (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }} className="rounded-2xl border border-[hsl(var(--border))] bg-[hsl(var(--card))] p-6">
            <h2 className="mb-4 text-lg font-semibold">Files &amp; Delivery</h2>
            <div className="space-y-2.5">
              {files.map((file) => (
                <div key={file.id} className="flex flex-col gap-2 rounded-xl border border-[hsl(var(--border))] bg-[hsl(var(--secondary)/0.3)] p-3 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex min-w-0 items-center gap-2.5">
                    {file.deliveryMode === 'ATTACHMENT' ? (
                      <Paperclip className="h-4 w-4 shrink-0 text-[hsl(var(--primary))]" />
                    ) : file.deliveryMode === 'INLINE_IMAGE' ? (
                      <ImageIcon className="h-4 w-4 shrink-0 text-[hsl(var(--accent))]" />
                    ) : (
                      <Link2 className="h-4 w-4 shrink-0 text-[hsl(var(--success))]" />
                    )}
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-[hsl(var(--foreground))]">{file.originalName}</p>
                      <p className="text-xs text-[hsl(var(--muted-foreground))]">
                        {formatFileSize(file.size)} ·{' '}
                        {file.deliveryMode === 'ATTACHMENT'
                          ? 'Attached to email (MIME)'
                          : file.deliveryMode === 'INLINE_IMAGE'
                            ? 'Inline image in email body'
                            : `Download link (${file.accessType === 'EXPIRING' ? 'Expiring' : 'Public'})`}
                      </p>
                    </div>
                  </div>
                  {file.deliveryMode === 'DOWNLOAD_LINK' && (
                    <button
                      type="button"
                      onClick={() => {
                        navigator.clipboard.writeText(`${window.location.origin}/api/files/download/${file.downloadToken}`);
                        toast.success('Download link copied');
                      }}
                      className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-[hsl(var(--border))] px-3 py-1.5 text-xs font-medium hover:bg-[hsl(var(--secondary))]"
                    >
                      <Copy className="h-3.5 w-3.5" /> Copy Link
                    </button>
                  )}
                </div>
              ))}
            </div>
          </motion.div>
        );
      })()}

      {/* Recipients Table */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="rounded-2xl border border-[hsl(var(--border))] bg-[hsl(var(--card))] overflow-hidden">
        <div className="flex items-center justify-between border-b border-[hsl(var(--border))] p-4">
          <h2 className="text-lg font-semibold">Recipients</h2>
          <select value={recipientFilter} onChange={(e) => { setRecipientFilter(e.target.value); setRecipientPage(1); }} className="h-9 rounded-lg border border-[hsl(var(--border))] bg-[hsl(var(--secondary))] px-3 text-sm outline-none">
            <option value="">All</option>
            <option value="SENT">Sent</option><option value="FAILED">Failed</option><option value="PENDING">Pending</option><option value="SENDING">Sending</option>
          </select>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead><tr className="border-b border-[hsl(var(--border))] bg-[hsl(var(--secondary)/0.3)]">
              <th className="px-4 py-3 text-left font-medium text-[hsl(var(--muted-foreground))]">Email</th>
              <th className="px-4 py-3 text-left font-medium text-[hsl(var(--muted-foreground))]">Name</th>
              <th className="px-4 py-3 text-left font-medium text-[hsl(var(--muted-foreground))]">Status</th>
              <th className="hidden px-4 py-3 text-left font-medium text-[hsl(var(--muted-foreground))] md:table-cell">Sent At</th>
              <th className="hidden px-4 py-3 text-left font-medium text-[hsl(var(--muted-foreground))] lg:table-cell">Error</th>
            </tr></thead>
            <tbody>
              {recipients.length > 0 ? recipients.map((r: any) => (
                <tr key={r.id} className="border-b border-[hsl(var(--border))] hover:bg-[hsl(var(--secondary)/0.2)]">
                  <td className="px-4 py-3 font-medium">{r.contact?.email}</td>
                  <td className="px-4 py-3 text-[hsl(var(--muted-foreground))]">{[r.contact?.firstName, r.contact?.lastName].filter(Boolean).join(' ') || '—'}</td>
                  <td className="px-4 py-3"><span className={`rounded-md px-2 py-0.5 text-xs font-medium ${
                    r.status === 'SENT' ? 'badge-success' : r.status === 'FAILED' ? 'badge-error' : r.status === 'SENDING' ? 'badge-warning' : 'bg-[hsl(var(--muted))] text-[hsl(var(--muted-foreground))]'
                  }`}>{r.status}</span></td>
                  <td className="hidden px-4 py-3 text-[hsl(var(--muted-foreground))] md:table-cell">{r.sentAt ? new Date(r.sentAt).toLocaleString() : '—'}</td>
                  <td className="hidden px-4 py-3 text-xs text-[hsl(var(--destructive))] lg:table-cell max-w-[200px] truncate">{r.error || '—'}</td>
                </tr>
              )) : (
                <tr><td colSpan={5} className="py-12 text-center text-sm text-[hsl(var(--muted-foreground))]">No recipients found</td></tr>
              )}
            </tbody>
          </table>
        </div>

        {recipientPagination && recipientPagination.totalPages > 1 && (
          <div className="flex items-center justify-between border-t border-[hsl(var(--border))] px-4 py-3">
            <p className="text-xs text-[hsl(var(--muted-foreground))]">Page {recipientPagination.page} of {recipientPagination.totalPages}</p>
            <div className="flex gap-1">
              <button onClick={() => setRecipientPage(p => Math.max(1, p - 1))} disabled={!recipientPagination.hasPrev} className="rounded-lg border border-[hsl(var(--border))] p-1.5 disabled:opacity-50"><ChevronLeft className="h-4 w-4" /></button>
              <button onClick={() => setRecipientPage(p => p + 1)} disabled={!recipientPagination.hasNext} className="rounded-lg border border-[hsl(var(--border))] p-1.5 disabled:opacity-50"><ChevronRight className="h-4 w-4" /></button>
            </div>
          </div>
        )}
      </motion.div>
      <ConfirmDialog
        isOpen={showCancelConfirm}
        onClose={() => { setShowCancelConfirm(false); setCancelError(null); }}
        onConfirm={() => actionMutation.mutate('cancel')}
        title="Cancel campaign?"
        description={
          <>
            Stop sending <strong className="text-[hsl(var(--foreground))]">{campaign.name}</strong>? Emails already delivered will keep their status, and remaining unsent recipients will be cancelled.
          </>
        }
        confirmLabel="Cancel campaign"
        variant="danger"
        isLoading={actionMutation.isPending}
        error={cancelError}
      />
    </div>
  );
}
