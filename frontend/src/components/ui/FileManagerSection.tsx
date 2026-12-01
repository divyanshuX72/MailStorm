/**
 * FileManagerSection — Reusable Add Files, Delivery Mode, Replace & Summary UI
 * Supports PDF, JPG, PNG, WebP, DOC, DOCX, XLS, XLSX, PPT, PPTX, TXT
 */

import { useRef, useState } from 'react';
import { filesApi } from '@/services/data.service';
import type { FileAccessType, FileDeliveryMode, StoredFileItem } from '@/types';
import toast from 'react-hot-toast';
import {
  Paperclip,
  Link2,
  Image as ImageIcon,
  Upload,
  Trash2,
  RefreshCw,
  Loader2,
  AlertCircle,
  Copy,
  Lock,
  Globe,
} from 'lucide-react';

export const ALLOWED_EXTENSIONS = [
  '.pdf', '.jpg', '.jpeg', '.png', '.webp',
  '.doc', '.docx', '.xls', '.xlsx', '.ppt', '.pptx', '.txt',
];

export const ALLOWED_MIME_TYPES = new Set([
  'application/pdf',
  'image/jpeg',
  'image/png',
  'image/webp',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'application/vnd.ms-excel',
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  'application/vnd.ms-powerpoint',
  'application/vnd.openxmlformats-officedocument.presentationml.presentation',
  'text/plain',
]);

export const IMAGE_MIME_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp']);
export const MAX_FILE_BYTES = 10 * 1024 * 1024; // 10 MB per file
export const MAX_TOTAL_ATTACHMENT_BYTES = 20 * 1024 * 1024; // 20 MB total MIME attachments

export function formatFileSize(bytes: number): string {
  if (bytes >= 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  return `${Math.max(1, Math.round(bytes / 1024))} KB`;
}

function getShortTypeLabel(mimeType: string, filename: string): string {
  const ext = filename.split('.').pop()?.toUpperCase();
  if (ext && ext.length <= 5) return ext;
  if (mimeType.includes('pdf')) return 'PDF';
  if (mimeType.includes('image')) return 'IMG';
  return 'FILE';
}

interface FileManagerSectionProps {
  files: StoredFileItem[];
  onChange: (files: StoredFileItem[]) => void;
  inheritedFiles?: StoredFileItem[];
  templateId?: string;
  campaignId?: string;
  showDeliverySummary?: boolean;
  onInsertInlineImage?: (file: StoredFileItem) => void;
}

export function FileManagerSection({
  files,
  onChange,
  inheritedFiles = [],
  templateId,
  campaignId,
  showDeliverySummary = false,
  onInsertInlineImage,
}: FileManagerSectionProps) {
  const addInputRef = useRef<HTMLInputElement>(null);
  const replaceInputRef = useRef<HTMLInputElement>(null);
  const [replacingId, setReplacingId] = useState<string | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);

  const validateClientFile = (file: File): string | null => {
    const ext = `.${(file.name.split('.').pop() || '').toLowerCase()}`;
    if (!ALLOWED_EXTENSIONS.includes(ext) || (file.type && !ALLOWED_MIME_TYPES.has(file.type))) {
      return `"${file.name}" is not a supported format. Allowed: PDF, JPG, PNG, WebP, DOC, DOCX, XLS, XLSX, PPT, PPTX, TXT.`;
    }
    if (file.size > MAX_FILE_BYTES) {
      return `"${file.name}" (${formatFileSize(file.size)}) exceeds the 10 MB per-file limit.`;
    }
    return null;
  };

  const handleFilesSelected = async (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0) return;
    setUploadError(null);

    const selected = Array.from(fileList);
    for (const f of selected) {
      const err = validateClientFile(f);
      if (err) {
        setUploadError(err);
        if (addInputRef.current) addInputRef.current.value = '';
        return;
      }
    }

    const currentAttachmentBytes = [...inheritedFiles, ...files]
      .filter((f) => f.deliveryMode === 'ATTACHMENT')
      .reduce((sum, f) => sum + f.size, 0);
    const incomingBytes = selected.reduce((sum, f) => sum + f.size, 0);
    const defaultMode: FileDeliveryMode =
      currentAttachmentBytes + incomingBytes > MAX_TOTAL_ATTACHMENT_BYTES
        ? 'DOWNLOAD_LINK'
        : 'ATTACHMENT';

    const formData = new FormData();
    selected.forEach((f) => formData.append('files', f));
    formData.append('deliveryMode', defaultMode);
    formData.append('accessType', 'PUBLIC');
    if (templateId) formData.append('templateId', templateId);
    if (campaignId) formData.append('campaignId', campaignId);

    setIsUploading(true);
    try {
      const res = await filesApi.upload(formData);
      const uploaded = res.data.data || [];
      onChange([...files, ...uploaded]);
      if (defaultMode === 'DOWNLOAD_LINK') {
        toast.success('Uploaded as download link (20 MB attachment limit reached)');
      } else {
        toast.success(`${uploaded.length} file(s) uploaded`);
      }
    } catch (error: any) {
      const msg = error.response?.data?.message || 'File upload failed';
      setUploadError(msg);
      toast.error(msg);
    } finally {
      setIsUploading(false);
      if (addInputRef.current) addInputRef.current.value = '';
    }
  };

  const handleDeliveryChange = async (file: StoredFileItem, deliveryMode: FileDeliveryMode) => {
    setUploadError(null);
    if (deliveryMode === 'ATTACHMENT') {
      const otherAttachmentBytes = [...inheritedFiles, ...files]
        .filter((f) => f.id !== file.id && f.deliveryMode === 'ATTACHMENT')
        .reduce((sum, f) => sum + f.size, 0);
      if (otherAttachmentBytes + file.size > MAX_TOTAL_ATTACHMENT_BYTES) {
        const msg = `Cannot attach "${file.originalName}" — total email attachments would exceed 20 MB. Keep it as a download link.`;
        setUploadError(msg);
        toast.error(msg);
        return;
      }
    }

    try {
      const res = await filesApi.update(file.id, { deliveryMode });
      const updated = res.data.data;
      if (!updated) return;
      onChange(files.map((f) => (f.id === file.id ? updated : f)));
      if (deliveryMode === 'INLINE_IMAGE' && onInsertInlineImage) {
        onInsertInlineImage(updated);
      }
    } catch (error: any) {
      const msg = error.response?.data?.message || 'Failed to update delivery option';
      setUploadError(msg);
      toast.error(msg);
    }
  };

  const handleAccessChange = async (
    file: StoredFileItem,
    accessType: FileAccessType,
    expiresInDays = 7
  ) => {
    try {
      const res = await filesApi.update(file.id, { accessType, expiresInDays });
      const updated = res.data.data;
      if (!updated) return;
      onChange(files.map((f) => (f.id === file.id ? updated : f)));
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to update link access');
    }
  };

  const handleReplaceSelected = async (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0 || !replacingId) return;
    const replacement = fileList[0];
    const err = validateClientFile(replacement);
    if (err) {
      setUploadError(err);
      setReplacingId(null);
      if (replaceInputRef.current) replaceInputRef.current.value = '';
      return;
    }

    const formData = new FormData();
    formData.append('file', replacement);
    setIsUploading(true);
    try {
      const res = await filesApi.replace(replacingId, formData);
      const updated = res.data.data;
      if (!updated) return;
      onChange(files.map((f) => (f.id === replacingId ? updated : f)));
      toast.success('File replaced');
    } catch (error: any) {
      const msg = error.response?.data?.message || 'Failed to replace file';
      setUploadError(msg);
      toast.error(msg);
    } finally {
      setIsUploading(false);
      setReplacingId(null);
      if (replaceInputRef.current) replaceInputRef.current.value = '';
    }
  };

  const handleRemove = async (id: string) => {
    try {
      await filesApi.remove(id);
      onChange(files.filter((f) => f.id !== id));
      toast.success('File removed');
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to remove file');
    }
  };

  const copyDownloadLink = (file: StoredFileItem) => {
    const url = `${window.location.origin}/api/files/download/${file.downloadToken}`;
    navigator.clipboard.writeText(url);
    toast.success('Download link copied');
  };

  const allCombined = [...inheritedFiles, ...files];
  const attachmentFiles = allCombined.filter((f) => f.deliveryMode === 'ATTACHMENT');
  const downloadFiles = allCombined.filter((f) => f.deliveryMode === 'DOWNLOAD_LINK');
  const inlineFiles = allCombined.filter((f) => f.deliveryMode === 'INLINE_IMAGE');
  const totalAttachmentBytes = attachmentFiles.reduce((sum, f) => sum + f.size, 0);

  return (
    <div className="space-y-3 rounded-xl border border-[hsl(var(--border))] bg-[hsl(var(--secondary)/0.25)] p-3.5 sm:p-4">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-sm font-medium text-[hsl(var(--foreground))]">Files &amp; Attachments</p>
          <p className="text-xs text-[hsl(var(--muted-foreground))]">
            PDF, JPG, PNG, WebP, DOC, DOCX, XLS, XLSX, PPT, PPTX, TXT · Max 10 MB/file · 20 MB total MIME attachments
          </p>
        </div>
        <button
          type="button"
          onClick={() => addInputRef.current?.click()}
          disabled={isUploading}
          className="inline-flex min-h-[40px] shrink-0 items-center justify-center gap-2 rounded-xl border border-[hsl(var(--primary)/0.4)] bg-[hsl(var(--primary)/0.1)] px-3.5 py-2 text-xs font-semibold text-[hsl(var(--primary))] transition-colors hover:bg-[hsl(var(--primary)/0.15)] disabled:opacity-50"
        >
          {isUploading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Upload className="h-4 w-4" />}
          Add Files
        </button>
      </div>

      <input
        ref={addInputRef}
        type="file"
        multiple
        accept={ALLOWED_EXTENSIONS.join(',')}
        onChange={(e) => handleFilesSelected(e.target.files)}
        className="hidden"
      />
      <input
        ref={replaceInputRef}
        type="file"
        accept={ALLOWED_EXTENSIONS.join(',')}
        onChange={(e) => handleReplaceSelected(e.target.files)}
        className="hidden"
      />

      {uploadError && (
        <div
          role="alert"
          className="flex items-start gap-2 rounded-xl border border-[hsl(var(--destructive)/0.4)] bg-[hsl(var(--destructive)/0.1)] p-2.5 text-xs text-[hsl(var(--destructive))]"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{uploadError}</span>
        </div>
      )}

      {/* Inherited Template Files (read-only preview in campaign) */}
      {inheritedFiles.length > 0 && (
        <div className="space-y-1.5">
          <p className="text-xs font-medium text-[hsl(var(--muted-foreground))]">
            Included from selected template:
          </p>
          {inheritedFiles.map((file) => (
            <div
              key={file.id}
              className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-[hsl(var(--border))] bg-[hsl(var(--card))] px-3 py-2 text-xs"
            >
              <div className="flex min-w-0 items-center gap-2">
                <span className="rounded bg-[hsl(var(--secondary))] px-1.5 py-0.5 font-mono text-[10px] font-semibold">
                  {getShortTypeLabel(file.mimeType, file.originalName)}
                </span>
                <span className="truncate font-medium text-[hsl(var(--foreground))]">{file.originalName}</span>
                <span className="shrink-0 text-[hsl(var(--muted-foreground))]">({formatFileSize(file.size)})</span>
              </div>
              <span className="rounded-md bg-[hsl(var(--primary)/0.1)] px-2 py-0.5 text-[11px] text-[hsl(var(--primary))]">
                {file.deliveryMode === 'ATTACHMENT'
                  ? 'Email Attachment'
                  : file.deliveryMode === 'INLINE_IMAGE'
                    ? 'Inline Image'
                    : 'Download Link'}
              </span>
            </div>
          ))}
        </div>
      )}

      {/* Uploaded Files List */}
      {files.length > 0 && (
        <div className="space-y-2.5">
          {files.map((file) => {
            const isImage = IMAGE_MIME_TYPES.has(file.mimeType);
            return (
              <div
                key={file.id}
                className="space-y-2.5 rounded-xl border border-[hsl(var(--border))] bg-[hsl(var(--card))] p-3"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded bg-[hsl(var(--secondary))] px-1.5 py-0.5 font-mono text-[10px] font-semibold text-[hsl(var(--foreground))]">
                        {getShortTypeLabel(file.mimeType, file.originalName)}
                      </span>
                      <p className="truncate text-sm font-medium text-[hsl(var(--foreground))]">
                        {file.originalName}
                      </p>
                      <span className="text-xs text-[hsl(var(--muted-foreground))]">
                        {formatFileSize(file.size)}
                      </span>
                    </div>
                  </div>
                  <div className="flex shrink-0 items-center gap-1">
                    <button
                      type="button"
                      onClick={() => {
                        setReplacingId(file.id);
                        replaceInputRef.current?.click();
                      }}
                      title="Replace file"
                      aria-label={`Replace ${file.originalName}`}
                      className="flex h-9 w-9 items-center justify-center rounded-lg text-[hsl(var(--muted-foreground))] hover:bg-[hsl(var(--secondary))] hover:text-[hsl(var(--foreground))]"
                    >
                      <RefreshCw className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleRemove(file.id)}
                      title="Remove file"
                      aria-label={`Remove ${file.originalName}`}
                      className="flex h-9 w-9 items-center justify-center rounded-lg text-[hsl(var(--muted-foreground))] hover:bg-[hsl(var(--destructive)/0.1)] hover:text-[hsl(var(--destructive))]"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>

                {/* Delivery Option Controls */}
                <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex flex-wrap gap-1.5">
                    <button
                      type="button"
                      onClick={() => handleDeliveryChange(file, 'ATTACHMENT')}
                      className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors ${
                        file.deliveryMode === 'ATTACHMENT'
                          ? 'border-[hsl(var(--primary))] bg-[hsl(var(--primary)/0.12)] text-[hsl(var(--primary))]'
                          : 'border-[hsl(var(--border))] text-[hsl(var(--muted-foreground))] hover:text-[hsl(var(--foreground))]'
                      }`}
                    >
                      <Paperclip className="h-3.5 w-3.5" />
                      Attach to email
                    </button>

                    <button
                      type="button"
                      onClick={() => handleDeliveryChange(file, 'DOWNLOAD_LINK')}
                      className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors ${
                        file.deliveryMode === 'DOWNLOAD_LINK'
                          ? 'border-[hsl(var(--primary))] bg-[hsl(var(--primary)/0.12)] text-[hsl(var(--primary))]'
                          : 'border-[hsl(var(--border))] text-[hsl(var(--muted-foreground))] hover:text-[hsl(var(--foreground))]'
                      }`}
                    >
                      <Link2 className="h-3.5 w-3.5" />
                      Add download link
                    </button>

                    {isImage && (
                      <button
                        type="button"
                        onClick={() => handleDeliveryChange(file, 'INLINE_IMAGE')}
                        className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors ${
                          file.deliveryMode === 'INLINE_IMAGE'
                            ? 'border-[hsl(var(--accent))] bg-[hsl(var(--accent)/0.12)] text-[hsl(var(--accent))]'
                            : 'border-[hsl(var(--border))] text-[hsl(var(--muted-foreground))] hover:text-[hsl(var(--foreground))]'
                        }`}
                      >
                        <ImageIcon className="h-3.5 w-3.5" />
                        Inline image
                      </button>
                    )}
                  </div>

                  {/* Link Visibility (Public vs Expiring) */}
                  {file.deliveryMode === 'DOWNLOAD_LINK' && (
                    <div className="flex flex-wrap items-center gap-1.5">
                      <select
                        aria-label={`Link access for ${file.originalName}`}
                        value={file.accessType}
                        onChange={(e) =>
                          handleAccessChange(file, e.target.value as FileAccessType, 7)
                        }
                        className="h-8 rounded-lg border border-[hsl(var(--border))] bg-[hsl(var(--secondary))] px-2 text-xs outline-none"
                      >
                        <option value="PUBLIC">Public link (brochure)</option>
                        <option value="EXPIRING">Expiring private link (7d)</option>
                      </select>
                      <button
                        type="button"
                        onClick={() => copyDownloadLink(file)}
                        title="Copy download link"
                        className="inline-flex h-8 items-center gap-1 rounded-lg border border-[hsl(var(--border))] px-2 text-xs text-[hsl(var(--muted-foreground))] hover:bg-[hsl(var(--secondary))] hover:text-[hsl(var(--foreground))]"
                      >
                        {file.accessType === 'EXPIRING' ? (
                          <Lock className="h-3 w-3 text-[hsl(var(--warning))]" />
                        ) : (
                          <Globe className="h-3 w-3 text-[hsl(var(--success))]" />
                        )}
                        <Copy className="h-3 w-3" />
                      </button>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Pre-send Delivery Summary */}
      {showDeliverySummary && allCombined.length > 0 && (
        <div className="space-y-1.5 rounded-xl border border-[hsl(var(--border))] bg-[hsl(var(--card))] p-3 text-xs">
          <p className="font-semibold text-[hsl(var(--foreground))]">Delivery Summary</p>
          <p className="text-[hsl(var(--muted-foreground))]">
            <span className="font-medium text-[hsl(var(--foreground))]">Attached to email ({attachmentFiles.length}):</span>{' '}
            {attachmentFiles.length > 0
              ? `${attachmentFiles.map((f) => f.originalName).join(', ')} (${formatFileSize(totalAttachmentBytes)} / 20 MB)`
              : 'None'}
          </p>
          <p className="text-[hsl(var(--muted-foreground))]">
            <span className="font-medium text-[hsl(var(--foreground))]">Download links in body ({downloadFiles.length}):</span>{' '}
            {downloadFiles.length > 0
              ? downloadFiles
                  .map(
                    (f) =>
                      `${f.originalName} [${f.accessType === 'EXPIRING' ? 'Expiring' : 'Public'}]`
                  )
                  .join(', ')
              : 'None'}
          </p>
          {inlineFiles.length > 0 && (
            <p className="text-[hsl(var(--muted-foreground))]">
              <span className="font-medium text-[hsl(var(--foreground))]">Inline images ({inlineFiles.length}):</span>{' '}
              {inlineFiles.map((f) => f.originalName).join(', ')}
            </p>
          )}
        </div>
      )}
    </div>
  );
}
