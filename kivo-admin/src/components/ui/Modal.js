'use client';

import { useEffect } from 'react';
import { IconX } from '@tabler/icons-react';

/**
 * Reusable modal.
 * @param {object} props
 * @param {boolean} props.isOpen
 * @param {() => void} props.onClose
 * @param {string} props.title
 * @param {string} [props.subtitle]
 * @param {React.ReactNode} props.children
 * @param {React.ReactNode} [props.footer]
 * @param {'sm'|'md'|'lg'} [props.size]
 */
export default function Modal({ isOpen, onClose, title, subtitle, children, footer, size = 'md' }) {
  // Close on Escape
  useEffect(() => {
    if (!isOpen) return;
    const handler = (e) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', handler);
    return () => document.removeEventListener('keydown', handler);
  }, [isOpen, onClose]);

  // Lock body scroll
  useEffect(() => {
    if (isOpen) {
      const original = document.body.style.overflow;
      document.body.style.overflow = 'hidden';
      return () => {
        document.body.style.overflow = original;
      };
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const widthClass = {
    sm: 'max-w-[420px]',
    md: 'max-w-[600px]',
    lg: 'max-w-[820px]',
  }[size];

  return (
    <div
      className="fixed inset-0 bg-black/70 backdrop-blur-sm z-[300] flex items-center justify-center p-5 overflow-auto"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div
        className={`bg-s1 border border-br rounded-rl w-full ${widthClass} max-h-[90vh] overflow-y-auto animate-slide-up`}
      >
        <div className="flex items-center justify-between p-5 border-b border-br flex-shrink-0">
          <div>
            <h2 className="font-display text-lg font-extrabold">{title}</h2>
            {subtitle && <p className="text-[13px] text-t2 mt-1">{subtitle}</p>}
          </div>
          <button
            onClick={onClose}
            className="bg-transparent border-0 text-t2 text-xl cursor-pointer transition-colors duration-150 hover:text-tx"
            aria-label="Close modal"
          >
            <IconX size={20} />
          </button>
        </div>
        <div className="p-5">{children}</div>
        {footer && (
          <div className="flex gap-[10px] p-5 border-t border-br flex-shrink-0 flex-wrap justify-end">
            {footer}
          </div>
        )}
      </div>
    </div>
  );
}
