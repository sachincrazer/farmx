// Shared reusable UI components for FarmX

import { useState } from 'react';

// ─── LOADING SPINNER ──────────────────────────────────────────────────────────
export function Spinner({ size = 'md' }) {
  const s = size === 'sm' ? 'w-4 h-4' : size === 'lg' ? 'w-10 h-10' : 'w-6 h-6';
  return (
    <div className={`${s} border-2 border-forest-500/30 border-t-forest-400 rounded-full animate-spin`} />
  );
}

// ─── EMPTY STATE ─────────────────────────────────────────────────────────────
export function EmptyState({ icon, title, description, action }) {
  return (
    <div className="text-center py-16 px-8">
      <div className="text-5xl mb-4">{icon}</div>
      <h3 className="text-lg font-display text-forest-200 mb-2">{title}</h3>
      {description && <p className="text-sm text-forest-500 mb-6">{description}</p>}
      {action}
    </div>
  );
}

// ─── MODAL ────────────────────────────────────────────────────────────────────
export function Modal({ title, onClose, children }) {
  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-box" onClick={e => e.stopPropagation()}>
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-xl font-display text-forest-100">{title}</h3>
          <button onClick={onClose} className="text-forest-500 hover:text-forest-200 text-2xl leading-none transition-colors">×</button>
        </div>
        {children}
      </div>
    </div>
  );
}

// ─── STAT CARD ────────────────────────────────────────────────────────────────
export function StatCard({ icon, label, value, color = 'text-forest-300', sublabel }) {
  return (
    <div className="stat-card animate-fade-up opacity-0">
      <div className="text-3xl mb-2">{icon}</div>
      <div className={`text-2xl font-bold ${color} mb-1`}>{value}</div>
      <div className="text-xs text-forest-500">{label}</div>
      {sublabel && <div className="text-xs text-forest-600 mt-0.5">{sublabel}</div>}
    </div>
  );
}

// ─── FORM FIELD ───────────────────────────────────────────────────────────────
export function Field({ label, children, hint }) {
  return (
    <div>
      <label className="block text-xs font-medium text-forest-400 mb-1.5">{label}</label>
      {children}
      {hint && <p className="text-xs text-forest-600 mt-1">{hint}</p>}
    </div>
  );
}

// ─── TOGGLE ──────────────────────────────────────────────────────────────────
export function Toggle({ value, onChange, label }) {
  return (
    <div className="flex items-center justify-between">
      {label && <span className="text-sm text-forest-300">{label}</span>}
      <button
        type="button"
        className={`toggle ${value ? 'on' : 'off'}`}
        onClick={() => onChange(!value)}
      />
    </div>
  );
}

// ─── CROP BADGE ───────────────────────────────────────────────────────────────
export function RiskBadge({ risk }) {
  const map = {
    critical: 'badge-red',
    high:     'badge-orange',
    medium:   'badge-yellow',
    low:      'badge-green',
  };
  const labels = { critical: '🔴 Critical', high: '🟠 High Risk', medium: '🟡 Medium', low: '🟢 Low Risk' };
  return <span className={`badge ${map[risk] || 'badge-green'}`}>{labels[risk] || risk}</span>;
}

// ─── STATUS BADGE ─────────────────────────────────────────────────────────────
export function StatusBadge({ status }) {
  const map = {
    pending:    'badge-yellow',
    confirmed:  'badge-blue',
    dispatched: 'badge-orange',
    delivered:  'badge-green',
    cancelled:  'badge-red',
    available:  'badge-green',
  };
  return <span className={`badge ${map[status] || 'badge-green'}`}>{status}</span>;
}

// ─── NOTIFICATION TOAST ───────────────────────────────────────────────────────
export function Toast({ msg, type = 'success', onClose }) {
  const color = type === 'error' ? 'bg-red-900/80 border-red-500/40' : 'bg-forest-800/90 border-forest-500/40';
  return (
    <div className={`fixed bottom-6 right-6 z-50 ${color} border rounded-xl px-5 py-3 text-sm flex items-center gap-3 shadow-2xl`}>
      <span>{type === 'error' ? '❌' : '✅'}</span>
      <span className="text-forest-100">{msg}</span>
      <button onClick={onClose} className="text-forest-400 hover:text-white ml-2">×</button>
    </div>
  );
}
