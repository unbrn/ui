"use client";

import React, { forwardRef, useId } from 'react';
import { cn } from '../../lib/utils';
import { getAccentVariables } from '../../lib/colors';
import './Textarea.css';

export interface TextareaProps {
  label?: React.ReactNode;
  description?: React.ReactNode;
  error?: string;
  variant?: 'filled' | 'outlined' | 'duo';
  fullWidth?: boolean;
  showCount?: boolean;
  disabled?: boolean;
  id?: string;
  maxLength?: number;
  value?: string;
  defaultValue?: string;
  onChange?: (e: React.ChangeEvent<HTMLTextAreaElement>) => void;
  placeholder?: string;
  className?: string;
  style?: React.CSSProperties;
  accentColor?: string;
  classNames?: {
    root?: string;
    container?: string;
    element?: string;
    label?: string;
    description?: string;
    error?: string;
    footer?: string;
    count?: string;
    dragIndicator?: string;
  };
  styles?: {
    root?: React.CSSProperties;
    container?: React.CSSProperties;
    element?: React.CSSProperties;
    label?: React.CSSProperties;
    description?: React.CSSProperties;
    error?: React.CSSProperties;
    footer?: React.CSSProperties;
    count?: React.CSSProperties;
    dragIndicator?: React.CSSProperties;
  };
}

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(
  (
    {
      className,
      style,
      label,
      description,
      error,
      variant = 'filled',
      fullWidth = false,
      showCount = false,
      disabled,
      id: customId,
      maxLength,
      value,
      defaultValue,
      onChange,
      placeholder,
      classNames,
      styles,
      accentColor,
    },
    ref
  ) => {
    const generatedId = useId();
    const id = customId || generatedId;
    const containerRef = React.useRef<HTMLDivElement>(null);
    const accentStyle = getAccentVariables(accentColor);

    const [internalLength, setInternalLength] = React.useState(
      (defaultValue?.toString() || "").length
    );
    const currentLength = value !== undefined ? value.length : internalLength;

    const handleChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
      setInternalLength(e.target.value.length);
      onChange?.(e);
    };

    const handleResizeStart = (e: React.MouseEvent | React.TouchEvent) => {
      if (disabled) return;

      const isTouch = 'touches' in e;
      const startY = isTouch ? e.touches[0].pageY : e.pageY;
      const startHeight = containerRef.current?.offsetHeight || 0;

      const handleMove = (moveEvent: MouseEvent | TouchEvent) => {
        if ('touches' in moveEvent) {
          if (moveEvent.cancelable) {
            moveEvent.preventDefault();
          }
        }
        const currentY = 'touches' in moveEvent ? moveEvent.touches[0].pageY : moveEvent.pageY;
        const deltaY = currentY - startY;
        if (containerRef.current) {
          const nextHeight = Math.max(120, startHeight + deltaY);
          containerRef.current.style.height = `${nextHeight}px`;
        }
      };

      const handleEnd = () => {
        window.removeEventListener('mousemove', handleMove as EventListener);
        window.removeEventListener('mouseup', handleEnd);
        window.removeEventListener('touchmove', handleMove as EventListener);
        window.removeEventListener('touchend', handleEnd);
        document.body.style.cursor = 'default';
      };

      window.addEventListener('mousemove', handleMove as EventListener);
      window.addEventListener('mouseup', handleEnd);
      window.addEventListener('touchmove', handleMove as EventListener, { passive: false });
      window.addEventListener('touchend', handleEnd);
      document.body.style.cursor = 'ns-resize';
    };

    return (
      <div
        className={cn(
          "unbrn-textarea-root",
          fullWidth && "unbrn-textarea-full-width",
          classNames?.root
        )}
        style={{ ...style, ...styles?.root, ...accentStyle }}
      >
        {label && (
          <label
            htmlFor={id}
            className={cn("unbrn-textarea-label", classNames?.label)}
            style={styles?.label}
          >
            {label}
          </label>
        )}

        <div
          ref={containerRef}
          className={cn(
            "unbrn-textarea-container",
            `unbrn-textarea-container-${variant}`,
            (variant === 'outlined' || variant === 'duo') && 'unbrn-glass',
            error && "unbrn-textarea-container-error",
            disabled && "unbrn-textarea-container-disabled",
            classNames?.container
          )}
          style={styles?.container}
        >
          <textarea
            ref={ref}
            id={id}
            disabled={disabled}
            maxLength={maxLength}
            aria-invalid={error ? true : undefined}
            aria-describedby={[
              error ? `${id}-error` : undefined,
              description && !error ? `${id}-description` : undefined,
            ].filter(Boolean).join(' ') || undefined}
            onChange={handleChange}
            value={value}
            defaultValue={defaultValue}
            placeholder={placeholder}
            className={cn(
              "unbrn-textarea",
              className,
              classNames?.element
            )}
            style={styles?.element}
          />

          <div className={cn("unbrn-textarea-footer", classNames?.footer)} style={styles?.footer}>
            <div className={cn("unbrn-textarea-count", classNames?.count)} style={styles?.count}>
              {showCount && (
                <>
                  {currentLength}{maxLength ? `/${maxLength}` : ''}
                </>
              )}
            </div>

            <div
              className={cn("unbrn-textarea-drag", classNames?.dragIndicator)}
              style={styles?.dragIndicator}
              role="separator"
              aria-orientation="horizontal"
              aria-label="Resize textarea"
              aria-disabled={disabled || undefined}
              tabIndex={disabled ? -1 : 0}
              onMouseDown={handleResizeStart}
              onTouchStart={handleResizeStart}
              onKeyDown={(e) => {
                if (disabled || !containerRef.current) return;
                const currentHeight = containerRef.current.offsetHeight;
                if (e.key === 'ArrowDown') {
                  e.preventDefault();
                  containerRef.current.style.height = `${currentHeight + 16}px`;
                } else if (e.key === 'ArrowUp') {
                  e.preventDefault();
                  containerRef.current.style.height = `${Math.max(120, currentHeight - 16)}px`;
                }
              }}
            >
              <span>DRAG</span>
              <div className="unbrn-textarea-drag-circle" />
            </div>
          </div>
        </div>

        {description && !error && (
          <p
            id={`${id}-description`}
            className={cn("unbrn-textarea-description", classNames?.description)}
            style={styles?.description}
          >
            {description}
          </p>
        )}

        {error && (
          <span
            id={`${id}-error`}
            role="alert"
            className={cn("unbrn-textarea-error-message", classNames?.error)}
            style={styles?.error}
          >
            {error}
          </span>
        )}
      </div>
    );
  }
);

Textarea.displayName = 'Textarea';
