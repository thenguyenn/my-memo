import React, { useRef, useState } from 'react';
import { CloseIcon, FileSpreadsheetIcon, UploadCloudIcon } from './Icons';

export function formatFileSize(bytes) {
  if (!bytes || Number.isNaN(bytes)) return '';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

/**
 * Ô tải file chuẩn dùng chung trong các modal Up file nguồn:
 * - Hỗ trợ kéo-thả có trạng thái highlight
 * - Hiển thị tên file + dung lượng + trạng thái rõ ràng
 * - Cho phép Đổi file (reset input.value để chọn lại cùng file nếu đã chỉnh sửa)
 * - Có nút X để xóa file vừa tải lên ngay trong modal
 */
export function FileDropSlot({
  idx,
  title,
  tag,
  tagType = 'req', // 'req' | 'opt'
  desc,
  accept = '.xlsx,.xlsm,.xls,.csv',
  file,
  disabled = false,
  onSelect,
  onClear,
}) {
  const inputRef = useRef(null);
  const [dragging, setDragging] = useState(false);

  const pickFile = (f) => {
    if (!f || disabled) return;
    onSelect(f);
  };

  const handleClear = (e) => {
    e.stopPropagation();
    if (disabled) return;
    if (inputRef.current) inputRef.current.value = '';
    if (onClear) onClear();
    else onSelect(null);
  };

  return (
    <div
      className={[
        'sd-file-row',
        file && 'sd-file-row--done',
        dragging && 'sd-file-row--drag',
      ]
        .filter(Boolean)
        .join(' ')}
      onDragEnter={(e) => {
        e.preventDefault();
        if (!disabled) setDragging(true);
      }}
      onDragOver={(e) => {
        e.preventDefault();
        if (!disabled && !dragging) setDragging(true);
      }}
      onDragLeave={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) {
          setDragging(false);
        }
      }}
      onDrop={(e) => {
        e.preventDefault();
        setDragging(false);
        const f = e.dataTransfer.files?.[0];
        if (f) pickFile(f);
      }}
    >
      <div className={`sd-file-num ${tagType === 'req' ? 'sd-file-num--req' : 'sd-file-num--opt'}`}>
        {file ? <FileSpreadsheetIcon size={16} /> : idx}
      </div>

      <div className="sd-file-info">
        <div className="sd-file-title">
          <span>{title}</span>
          {tag && (
            <span className={tagType === 'req' ? 'sd-tag-req' : 'sd-tag-opt'}>
              {tag}
            </span>
          )}
        </div>
        <div className="sd-file-desc">
          {file ? (
            <span className="sd-file-picked">
              <span className="sd-file-name" title={file.name}>{file.name}</span>
              {file.size > 0 && (
                <span className="sd-file-size">{formatFileSize(file.size)}</span>
              )}
            </span>
          ) : (
            <span>{dragging ? 'Thả file vào đây để tải lên…' : desc}</span>
          )}
        </div>
      </div>

      <input
        ref={inputRef}
        type="file"
        accept={accept}
        style={{ display: 'none' }}
        onChange={(e) => {
          const f = e.target.files?.[0];
          if (f) pickFile(f);
          e.target.value = '';
        }}
      />

      <div className="sd-file-actions">
        <button
          type="button"
          className="ghost sd-choose-btn"
          disabled={disabled}
          onClick={() => inputRef.current?.click()}
        >
          {!file && <UploadCloudIcon size={14} />}
          <span>{file ? 'Đổi file' : 'Chọn file'}</span>
        </button>

        {file && (
          <button
            type="button"
            className="sd-file-remove-btn"
            disabled={disabled}
            onClick={handleClear}
            title="Xóa file này"
            aria-label={`Xóa file ${file.name}`}
          >
            <CloseIcon size={15} />
          </button>
        )}
      </div>
    </div>
  );
}
