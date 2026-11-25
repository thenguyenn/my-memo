import React from 'react';
import { CloseIcon, SearchIcon } from './Icons';

export function SearchBar({ value, onChange }) {
  return (
    <div className="search">
      <SearchIcon size={16} className="search-icon" />
      <input
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder="Nhập tên hoặc số điện thoại…"
        aria-label="Tìm kiếm khách hàng theo tên hoặc số điện thoại"
      />
      {value && (
        <button
          type="button"
          className="search-clear"
          onClick={() => onChange('')}
          aria-label="Xóa từ khóa tìm kiếm"
        >
          <CloseIcon size={14} />
        </button>
      )}
    </div>
  );
}
