"use client";

import React, { forwardRef, useId, useCallback, useRef } from 'react';
import { cn } from '../../lib/utils';
import { getAccentVariables } from '../../lib/colors';
import './Input.css';

export interface InputProps {
  label?: React.ReactNode;
  description?: React.ReactNode;
  error?: string;
  variant?: 'filled' | 'outlined' | 'duo';
  size?: 1 | 2 | 3;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
  kbd?: string;
  fullWidth?: boolean;
  progressLevel?: 0 | 1 | 2 | 3;
  className?: string;
  style?: React.CSSProperties;
  disabled?: boolean;
  id?: string;
  value?: string | number;
  defaultValue?: string | number;
  onChange?: (e: React.ChangeEvent<HTMLInputElement>) => void;
  placeholder?: string;
  type?: string;
  readOnly?: boolean;
  accentColor?: string;
  min?: number;
  max?: number;
  step?: number;
  hideControls?: boolean;
  classNames?: {
    root?: string;
    container?: string;
    element?: string;
    label?: string;
    description?: string;
    error?: string;
    icon?: string;
    progressContainer?: string;
    progressBar?: string;
    stepper?: string;
    stepperButton?: string;
  };
  styles?: {
    root?: React.CSSProperties;
    container?: React.CSSProperties;
    element?: React.CSSProperties;
    label?: React.CSSProperties;
    description?: React.CSSProperties;
    error?: React.CSSProperties;
    icon?: React.CSSProperties;
    progressContainer?: React.CSSProperties;
    progressBar?: React.CSSProperties;
    stepper?: React.CSSProperties;
    stepperButton?: React.CSSProperties;
  };
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  (
    {
      className,
      label,
      description,
      error,
      variant = 'filled',
      size = 2,
      leftIcon,
      rightIcon,
      kbd,
      fullWidth = false,
      progressLevel,
      disabled,
      id,
      value,
      defaultValue,
      onChange,
      placeholder,
      type = 'text',
      readOnly,
      classNames,
      styles,
      style,
      accentColor,
      min,
      max,
      step = 1,
      hideControls = false,
    },
    ref
  ) => {
    const generatedId = useId();
    const resolvedId = id || generatedId;
    const resolvedSize = size === 1 ? 'sm' : size === 3 ? 'lg' : 'default';
    const accentStyle = getAccentVariables(accentColor);
    const internalRef = useRef<HTMLInputElement>(null);

    const setRefs = useCallback(
      (node: HTMLInputElement | null) => {
        internalRef.current = node;
        if (typeof ref === 'function') {
          ref(node);
        } else if (ref) {
          (ref as React.RefObject<HTMLInputElement | null>).current = node;
        }
      },
      [ref]
    );

    const isNumber = type === 'number';

    const triggerChange = useCallback((input: HTMLInputElement, nextVal: string) => {
      const tracker = (input as unknown as { _valueTracker?: { setValue: (v: string) => void } })
        ._valueTracker;
      if (tracker) {
        tracker.setValue(input.value);
      }
      const nativeInputValueSetter = Object.getOwnPropertyDescriptor(
        window.HTMLInputElement.prototype,
        'value'
      )?.set;
      if (nativeInputValueSetter) {
        nativeInputValueSetter.call(input, nextVal);
      } else {
        input.value = nextVal;
      }
      // React's onChange is driven by the native 'input' event, so dispatching
      // only that event invokes the handler exactly once.
      input.dispatchEvent(new Event('input', { bubbles: true }));
    }, []);

    const handleStep = useCallback(
      (direction: 'up' | 'down') => {
        const input = internalRef.current;
        if (!input || disabled || readOnly) return;

        const currentVal = parseFloat(input.value) || 0;
        const stepVal = step ?? 1;
        const newVal = direction === 'up' ? currentVal + stepVal : currentVal - stepVal;

        const clampedVal = Math.round(newVal * 1e10) / 1e10;
        if (min !== undefined && clampedVal < min) return;
        if (max !== undefined && clampedVal > max) return;

        triggerChange(input, String(clampedVal));
        input.focus();
      },
      [disabled, readOnly, step, min, max, triggerChange]
    );

    const descriptionId = `${resolvedId}-description`;
    const errorId = `${resolvedId}-error`;
    const describedBy = [error ? errorId : undefined, description && !error ? descriptionId : undefined]
      .filter(Boolean)
      .join(' ') || undefined;

    return (
      <div
        className={cn(
          "unbrn-input-root",
          fullWidth && "unbrn-input-full-width",
          classNames?.root
        )}
        style={{ ...style, ...styles?.root, ...accentStyle }}
      >
        {label && (
          <label
            htmlFor={resolvedId}
            className={cn("unbrn-input-label", classNames?.label)}
            style={styles?.label}
          >
            {label}
          </label>
        )}

        <div
          className={cn(
            "unbrn-input-container",
            `unbrn-input-container-${variant}`,
            `unbrn-input-container-${resolvedSize}`,
            (variant === 'outlined' || variant === 'duo') && 'unbrn-glass',
            isNumber && "unbrn-input-container-number",
            error && "unbrn-input-container-error",
            disabled && "unbrn-input-container-disabled",
            classNames?.container
          )}
          style={styles?.container}
        >
          {leftIcon && (
            <div className={cn("unbrn-input-icon unbrn-input-icon-left", classNames?.icon)} style={styles?.icon}>
              {leftIcon}
            </div>
          )}

          <input
            ref={setRefs}
            id={resolvedId}
            disabled={disabled}
            readOnly={readOnly}
            type={type}
            value={value}
            defaultValue={defaultValue}
            onChange={onChange}
            aria-invalid={error ? true : undefined}
            aria-describedby={describedBy}
            placeholder={placeholder}
            min={isNumber ? min : undefined}
            max={isNumber ? max : undefined}
            step={isNumber ? step : undefined}
            className={cn(
              "unbrn-input",
              isNumber && "unbrn-input-number",
              className,
              classNames?.element
            )}
            style={styles?.element}
          />

          {isNumber && !hideControls && (
            <div
              className={cn("unbrn-input-stepper", classNames?.stepper)}
              style={styles?.stepper}
            >
              <button
                type="button"
                tabIndex={-1}
                aria-label="Increase value"
                disabled={disabled || readOnly}
                className={cn("unbrn-input-stepper-btn unbrn-input-stepper-up", classNames?.stepperButton)}
                style={styles?.stepperButton}
                onClick={() => handleStep('up')}
              >
                <svg width="10" height="10" viewBox="0 0 10 10" fill="none">
                  <path d="M2 6.5L5 3.5L8 6.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
              </button>
              <button
                type="button"
                tabIndex={-1}
                aria-label="Decrease value"
                disabled={disabled || readOnly}
                className={cn("unbrn-input-stepper-btn unbrn-input-stepper-down", classNames?.stepperButton)}
                style={styles?.stepperButton}
                onClick={() => handleStep('down')}
              >
                <svg width="10" height="10" viewBox="0 0 10 10" fill="none">
                  <path d="M2 3.5L5 6.5L8 3.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
              </button>
            </div>
          )}

          {(kbd || rightIcon) && (
            <div className="unbrn-input-right-section">
              {kbd && (
                <kbd className="unbrn-input-kbd">
                  {kbd}
                </kbd>
              )}
              {rightIcon && (
                <div className={cn("unbrn-input-icon unbrn-input-icon-right", classNames?.icon)} style={styles?.icon}>
                  {rightIcon}
                </div>
              )}
            </div>
          )}
        </div>

        {progressLevel !== undefined && (
          <div className={cn("unbrn-input-progress-container", classNames?.progressContainer)} style={styles?.progressContainer}>
            <div
              className={cn(
                "unbrn-input-progress-bar unbrn-input-progress-bar-1",
                progressLevel >= 1 && "active",
                classNames?.progressBar
              )}
              style={styles?.progressBar}
            />
            <div
              className={cn(
                "unbrn-input-progress-bar unbrn-input-progress-bar-2",
                progressLevel >= 2 && "active",
                classNames?.progressBar
              )}
              style={styles?.progressBar}
            />
            <div
              className={cn(
                "unbrn-input-progress-bar unbrn-input-progress-bar-3",
                progressLevel >= 3 && "active",
                classNames?.progressBar
              )}
              style={styles?.progressBar}
            />
          </div>
        )}

        {description && !error && (
          <p
            id={descriptionId}
            className={cn("unbrn-input-description", classNames?.description)}
            style={styles?.description}
          >
            {description}
          </p>
        )}

        {error && (
          <span
            id={errorId}
            role="alert"
            className={cn("unbrn-input-error-message", classNames?.error)}
            style={styles?.error}
          >
            {error}
          </span>
        )}
      </div>
    );
  }
);

Input.displayName = 'Input';
