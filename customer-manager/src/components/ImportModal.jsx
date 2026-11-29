import React from 'react';
import { FileDropSlot } from './FileDropSlot';
import { CloseIcon } from './Icons';

export function ImportModal({
  selectedFile,
  importData,
  importing,
  onFileUpload,
  onClearFile,
  onImport,
  onClose,
  onProgressUpdate,
}) {
  const handleImport = async () => {
    await onImport(onProgressUpdate);
  };

  return (
    <div className="panel import-panel">
      <div className="panel-title">
        <h2>Import danh bạ</h2>
        <button
          type="button"
          className="modal-close-icon-btn"
          onClick={onClose}
          disabled={importing}
          aria-label="Đóng bảng import"
        >
          <CloseIcon size={17} />
        </button>
      </div>

      <FileDropSlot
        idx="01"
        title="File danh bạ khách hàng"
        tag="Bắt buộc"
        tagType="req"
        desc="Kéo thả hoặc chọn file .txt, .json, .xlsx, .xls"
        accept=".txt,.json,.xlsx,.xls"
        file={selectedFile}
        disabled={importing}
        onSelect={onFileUpload}
        onClear={() => {
          if (onClearFile) onClearFile();
          else onFileUpload(null);
        }}
      />

      {importData.length > 0 && (
        <>
          <div className="import-preview">
            <h3>Xem trước {importData.length} khách hàng:</h3>
            <div className="preview-table-scroll">
              <table className="preview-table">
                <thead>
                  <tr>
                    <th style={{ width: '50px' }}>#</th>
                    <th>Tên khách hàng</th>
                    <th>Số điện thoại</th>
                    <th>Địa chỉ</th>
                  </tr>
                </thead>
                <tbody>
                  {importData.slice(0, 10).map((item, idx) => (
                    <tr key={idx}>
                      <td>{idx + 1}</td>
                      <td>{item.name}</td>
                      <td>{item.phone}</td>
                      <td>{item.address}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {importData.length > 10 && (
              <p className="muted" style={{ marginTop: '12px', textAlign: 'center' }}>
                … và {importData.length - 10} khách hàng khác
              </p>
            )}
          </div>

          <div className="form-actions">
            <button type="button" className="ghost" onClick={onClose} disabled={importing}>
              Hủy
            </button>
            <button
              type="button"
              className="primary"
              onClick={handleImport}
              disabled={importing}
            >
              {importing ? 'Đang import…' : `Import ${importData.length} khách hàng`}
            </button>
          </div>
        </>
      )}
    </div>
  );
}
