import React from 'react';
import { Link } from 'react-router-dom';

interface TermsConsentCheckboxProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
  showError?: boolean;
}

export const TERMS_CONSENT_ERROR =
  'Vui lòng đồng ý với Điều khoản sử dụng và Chính sách quyền riêng tư để tiếp tục.';

export const TermsConsentCheckbox: React.FC<TermsConsentCheckboxProps> = ({ checked, onChange, showError }) => (
  <label
    className={`flex items-start gap-2.5 p-3 rounded-xl border cursor-pointer select-none transition-colors ${
      showError ? 'border-red-400 bg-red-50' : 'border-slate-200 bg-slate-50/70 hover:border-slate-300'
    }`}
  >
    <input
      type="checkbox"
      checked={checked}
      onChange={(e) => onChange(e.target.checked)}
      aria-invalid={showError || undefined}
      className="mt-0.5 w-4 h-4 shrink-0 rounded border-slate-300 accent-[#2563EB] cursor-pointer"
    />
    <span className="text-xs leading-relaxed text-slate-600">
      Tôi đã đọc và đồng ý với{' '}
      <Link
        to="/terms"
        target="_blank"
        rel="noopener noreferrer"
        className="font-semibold text-[#2563EB] hover:text-[#1D4ED8] hover:underline"
      >
        Điều khoản sử dụng
      </Link>{' '}
      và{' '}
      <Link
        to="/privacy"
        target="_blank"
        rel="noopener noreferrer"
        className="font-semibold text-[#2563EB] hover:text-[#1D4ED8] hover:underline"
      >
        Chính sách quyền riêng tư
      </Link>{' '}
      của devReady.
    </span>
  </label>
);
