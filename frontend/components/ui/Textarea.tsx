// filepath: frontend/components/ui/Textarea.tsx
'use client'
// Client Component - Required for: auto-grow functionality with useRef and useEffect

import { motion, AnimatePresence } from 'framer-motion';
import { TextareaHTMLAttributes, forwardRef, useEffect, useRef, useState } from 'react';

interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  error?: string;
  helperText?: string;
  autoGrow?: boolean;
  maxRows?: number;
}

const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(
  (
    {
      label,
      error,
      helperText,
      autoGrow = false,
      maxRows = 10,
      className = '',
      value,
      onChange,
      onFocus,
      onBlur,
      disabled,
      rows = 3,
      ...props
    },
    forwardedRef
  ) => {
    const [isFocused, setIsFocused] = useState(false);
    const internalRef = useRef<HTMLTextAreaElement>(null);
    const textareaRef = (forwardedRef as React.RefObject<HTMLTextAreaElement>) || internalRef;

    const hasValue = value !== undefined && value !== '';
    const isFloating = isFocused || hasValue;

    // Auto-grow functionality
    useEffect(() => {
      if (autoGrow && textareaRef.current) {
        const textarea = textareaRef.current;
        textarea.style.height = 'auto';
        const scrollHeight = textarea.scrollHeight;
        const lineHeight = parseInt(getComputedStyle(textarea).lineHeight);
        const maxHeight = lineHeight * maxRows;
        textarea.style.height = `${Math.min(scrollHeight, maxHeight)}px`;
      }
    }, [value, autoGrow, maxRows, textareaRef]);

    const handleFocus = (e: React.FocusEvent<HTMLTextAreaElement>) => {
      setIsFocused(true);
      onFocus?.(e);
    };

    const handleBlur = (e: React.FocusEvent<HTMLTextAreaElement>) => {
      setIsFocused(false);
      onBlur?.(e);
    };

    const baseStyles =
      'peer w-full rounded-lg border bg-white dark:bg-slate-800 px-4 text-base text-slate-900 dark:text-slate-100 transition-all duration-200 focus:outline-none focus:ring-2 disabled:opacity-50 disabled:cursor-not-allowed resize-none';

    const borderStyles = error
      ? 'border-red-300 focus:border-red-600 focus:ring-red-600/20'
      : 'border-slate-300 dark:border-slate-600 focus:border-blue-600 focus:ring-blue-600/20';

    const paddingStyles = label && isFloating ? 'pt-6 pb-2' : 'py-3';

    const textareaClassName = `${baseStyles} ${borderStyles} ${paddingStyles} ${className}`;

    return (
      <div className="relative w-full">
        {/* Textarea field */}
        <textarea
          ref={textareaRef}
          className={textareaClassName}
          value={value}
          onChange={onChange}
          onFocus={handleFocus}
          onBlur={handleBlur}
          disabled={disabled}
          rows={autoGrow ? 1 : rows}
          placeholder={!label ? props.placeholder : undefined}
          {...props}
        />

        {/* Floating label */}
        {label && (
          <motion.label
            className={`absolute left-4 pointer-events-none select-none transition-all duration-200 ${
              error
                ? 'text-red-600 dark:text-red-400'
                : isFocused
                ? 'text-blue-600 dark:text-blue-400'
                : 'text-slate-500 dark:text-slate-400'
            }`}
            animate={
              isFloating
                ? { top: '0.5rem', fontSize: '0.75rem', fontWeight: 500 }
                : { top: '1rem', fontSize: '1rem', fontWeight: 400 }
            }
            transition={{ duration: 0.2, ease: 'easeOut' }}
          >
            {label}
          </motion.label>
        )}

        {/* Error or helper text */}
        <AnimatePresence mode="wait">
          {error && (
            <motion.p
              initial={{ opacity: 0, y: -4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              className="mt-1.5 text-sm text-red-600 dark:text-red-400"
            >
              {error}
            </motion.p>
          )}
          {!error && helperText && (
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="mt-1.5 text-xs text-slate-500 dark:text-slate-400"
            >
              {helperText}
            </motion.p>
          )}
        </AnimatePresence>
      </div>
    );
  }
);

Textarea.displayName = 'Textarea';

export { Textarea };
