// filepath: frontend/components/ui/Input.tsx
'use client'
// Client Component - Required for: useState for floating label behavior

import { motion, AnimatePresence } from 'framer-motion';
import { InputHTMLAttributes, forwardRef, useState } from 'react';

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  helperText?: string;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
}

const Input = forwardRef<HTMLInputElement, InputProps>(
  (
    {
      label,
      error,
      helperText,
      leftIcon,
      rightIcon,
      className = '',
      value,
      onChange,
      onFocus,
      onBlur,
      type = 'text',
      disabled,
      ...props
    },
    ref
  ) => {
    const [isFocused, setIsFocused] = useState(false);
    const hasValue = value !== undefined && value !== '';
    const isFloating = isFocused || hasValue;

    const handleFocus = (e: React.FocusEvent<HTMLInputElement>) => {
      setIsFocused(true);
      onFocus?.(e);
    };

    const handleBlur = (e: React.FocusEvent<HTMLInputElement>) => {
      setIsFocused(false);
      onBlur?.(e);
    };

    const baseStyles =
      'peer w-full rounded-lg border bg-white dark:bg-slate-800 px-4 py-3 text-base text-slate-900 dark:text-slate-100 transition-all duration-200 focus:outline-none focus:ring-2 disabled:opacity-50 disabled:cursor-not-allowed';

    const borderStyles = error
      ? 'border-red-300 focus:border-red-600 focus:ring-red-600/20'
      : 'border-slate-300 dark:border-slate-600 focus:border-blue-600 focus:ring-blue-600/20';

    const paddingStyles = {
      withLeftIcon: 'pl-11',
      withRightIcon: 'pr-11',
      withLabel: isFloating ? 'pt-6 pb-2' : 'py-3',
    };

    let inputClassName = `${baseStyles} ${borderStyles} ${className}`;

    if (leftIcon) inputClassName += ` ${paddingStyles.withLeftIcon}`;
    if (rightIcon) inputClassName += ` ${paddingStyles.withRightIcon}`;
    if (label) inputClassName += ` ${paddingStyles.withLabel}`;

    return (
      <div className="relative w-full">
        {/* Left icon */}
        {leftIcon && (
          <div className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 dark:text-slate-500">
            {leftIcon}
          </div>
        )}

        {/* Input field */}
        <input
          ref={ref}
          type={type}
          className={inputClassName}
          value={value}
          onChange={onChange}
          onFocus={handleFocus}
          onBlur={handleBlur}
          disabled={disabled}
          placeholder={!label ? props.placeholder : undefined}
          {...props}
        />

        {/* Floating label */}
        {label && (
          <motion.label
            className={`absolute left-4 pointer-events-none select-none transition-all duration-200 ${
              leftIcon ? 'left-11' : 'left-4'
            } ${
              error
                ? 'text-red-600 dark:text-red-400'
                : isFocused
                ? 'text-blue-600 dark:text-blue-400'
                : 'text-slate-500 dark:text-slate-400'
            }`}
            animate={
              isFloating
                ? { top: '0.5rem', fontSize: '0.75rem', fontWeight: 500 }
                : { top: '50%', fontSize: '1rem', fontWeight: 400, translateY: '-50%' }
            }
            transition={{ duration: 0.2, ease: 'easeOut' }}
          >
            {label}
          </motion.label>
        )}

        {/* Right icon */}
        {rightIcon && (
          <div className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 dark:text-slate-500">
            {rightIcon}
          </div>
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

Input.displayName = 'Input';

export { Input };
