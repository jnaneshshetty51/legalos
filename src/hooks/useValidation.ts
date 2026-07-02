/**
 * useValidation Hook
 * 
 * A React hook for validating form inputs with real-time feedback.
 * Provides validation state management and formatting capabilities.
 */

import { useState, useCallback, useRef, useEffect } from 'react';
import type { ValidationResult } from '@/lib/validations';

/**
 * Validation state interface
 */
export interface ValidationState {
    value: string;
    result: ValidationResult;
    isValid: boolean;
    isTouched: boolean;
    isValidating: boolean;
}

/**
 * Hook configuration options
 */
export interface UseValidationOptions {
    /** Initial value */
    initialValue?: string;
    /** Whether to validate on mount */
    validateOnMount?: boolean;
    /** Debounce validation in milliseconds */
    debounceMs?: number;
}

/**
 * Hook return type
 */
export interface UseValidationReturn {
    /** Current value */
    value: string;
    /** Set value directly (won't trigger validation) */
    setValue: (value: string) => void;
    /** Validate the current value */
    validate: (value?: string) => ValidationResult;
    /** Current validation result */
    result: ValidationResult;
    /** Whether the current value is valid */
    isValid: boolean;
    /** Whether the field has been touched */
    isTouched: boolean;
    /** Whether validation is in progress */
    isValidating: boolean;
    /** Error message if invalid */
    error: string | undefined;
    /** Formatted value if valid */
    formatted: string | undefined;
    /** Reset validation state */
    reset: () => void;
    /** Touch the field (mark as interacted with) */
    touch: () => void;
}

/**
 * Custom hook for input validation
 * 
 * @param validator - Validation function that returns ValidationResult
 * @param options - Hook configuration options
 * @returns Validation state and methods
 * 
 * @example
 * ```tsx
 * const { value, setValue, isValid, error, validate, touch } = useValidation(validateCIN);
 * 
 * return (
 *   <div>
 *     <input
 *       value={value}
 *       onChange={(e) => setValue(e.target.value)}
 *       onBlur={touch}
 *     />
 *     {isTouched && error && <span className="error">{error}</span>}
 *   </div>
 * );
 * ```
 */
export function useValidation(
    validator: (value: string) => ValidationResult,
    options: UseValidationOptions = {}
): UseValidationReturn {
    const { initialValue = '', validateOnMount = false, debounceMs = 0 } = options;

    const [state, setState] = useState<ValidationState>(() => ({
        value: initialValue,
        result: { isValid: false },
        isValid: false,
        isTouched: false,
        isValidating: false,
    }));

    // Debounce timer ref
    const debounceTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
    const latestValidatorRef = useRef(validator);

    // Keep validator ref up to date
    useEffect(() => {
        latestValidatorRef.current = validator;
    }, [validator]);

    /**
     * Perform validation and update state
     */
    const performValidation = useCallback((valueToValidate: string): ValidationResult => {
        const result = latestValidatorRef.current(valueToValidate);

        setState((prev) => ({
            ...prev,
            value: valueToValidate,
            result,
            isValid: result.isValid,
            isValidating: false,
        }));

        return result;
    }, []);

    /**
     * Validate a value (optionally provide a specific value to validate)
     */
    const validate = useCallback((valueToValidate?: string): ValidationResult => {
        const value = valueToValidate !== undefined ? valueToValidate : state.value;

        if (debounceMs > 0) {
            // Clear existing timer
            if (debounceTimerRef.current) {
                clearTimeout(debounceTimerRef.current);
            }

            setState((prev) => ({ ...prev, isValidating: true }));

            // Set new debounced validation
            debounceTimerRef.current = setTimeout(() => {
                performValidation(value);
            }, debounceMs);

            // Return current state result during debounce
            return state.result;
        }

        return performValidation(value);
    }, [state.value, debounceMs, performValidation]);

    /**
     * Set value without triggering validation
     */
    const setValue = useCallback((newValue: string) => {
        setState((prev) => ({
            ...prev,
            value: newValue,
        }));
    }, []);

    /**
     * Mark field as touched
     */
    const touch = useCallback(() => {
        setState((prev) => {
            if (!prev.isTouched) {
                // Validate on first touch if not already validated
                const result = prev.value ? latestValidatorRef.current(prev.value) : { isValid: false, error: 'Value is required' };
                return {
                    ...prev,
                    isTouched: true,
                    result,
                    isValid: result.isValid,
                };
            }
            return prev;
        });
    }, []);

    /**
     * Reset validation state
     */
    const reset = useCallback(() => {
        if (debounceTimerRef.current) {
            clearTimeout(debounceTimerRef.current);
        }
        setState({
            value: initialValue,
            result: { isValid: false },
            isValid: false,
            isTouched: false,
            isValidating: false,
        });
    }, [initialValue]);

    // Validate on mount if specified
    useEffect(() => {
        if (validateOnMount && initialValue) {
            performValidation(initialValue);
        }
    }, [validateOnMount, initialValue, performValidation]);

    // Cleanup timer on unmount
    useEffect(() => {
        return () => {
            if (debounceTimerRef.current) {
                clearTimeout(debounceTimerRef.current);
            }
        };
    }, []);

    return {
        value: state.value,
        setValue,
        validate,
        result: state.result,
        isValid: state.isValid,
        isTouched: state.isTouched,
        isValidating: state.isValidating,
        error: state.result.error,
        formatted: state.result.formatted,
        reset,
        touch,
    };
}

/**
 * Hook for managing multiple validation fields
 */
export interface UseMultiValidationOptions extends UseValidationOptions {
    /** Field configurations */
    fields: Record<string, (value: string) => ValidationResult>;
}

export interface UseMultiValidationReturn {
    /** Get validation state for a field */
    getField: (fieldName: string) => UseValidationReturn;
    /** Validate all fields */
    validateAll: () => boolean;
    /** Reset all fields */
    resetAll: () => void;
    /** Check if all fields are valid */
    isAllValid: boolean;
    /** Get first error message */
    firstError: string | undefined;
}

/**
 * Hook for validating multiple fields
 *
 * Manages one ValidationState per field directly (rather than calling
 * useValidation in a loop, which would violate the Rules of Hooks since the
 * number of fields can vary between renders).
 */
export function useMultiValidation(
    options: UseMultiValidationOptions
): UseMultiValidationReturn {
    const { fields, initialValue = '' } = options;
    const fieldNames = Object.keys(fields);
    const latestFieldsRef = useRef(fields);
    useEffect(() => {
        latestFieldsRef.current = fields;
    }, [fields]);

    const [states, setStates] = useState<Record<string, ValidationState>>(() => {
        const initial: Record<string, ValidationState> = {};
        for (const name of fieldNames) {
            initial[name] = {
                value: initialValue,
                result: { isValid: false },
                isValid: false,
                isTouched: false,
                isValidating: false,
            };
        }
        return initial;
    });

    const validateField = useCallback((name: string, value: string) => {
        const result = latestFieldsRef.current[name](value);
        setStates((prev) => ({
            ...prev,
            [name]: {
                ...prev[name],
                value,
                result,
                isValid: result.isValid,
            },
        }));
        return result;
    }, []);

    const makeField = useCallback((name: string): UseValidationReturn => {
        const state = states[name] ?? {
            value: initialValue,
            result: { isValid: false },
            isValid: false,
            isTouched: false,
            isValidating: false,
        };

        return {
            value: state.value,
            setValue: (value: string) =>
                setStates((prev) => ({ ...prev, [name]: { ...prev[name], value } })),
            validate: (value?: string) => validateField(name, value !== undefined ? value : state.value),
            result: state.result,
            isValid: state.isValid,
            isTouched: state.isTouched,
            isValidating: state.isValidating,
            error: state.result.error,
            formatted: state.result.formatted,
            reset: () =>
                setStates((prev) => ({
                    ...prev,
                    [name]: {
                        value: initialValue,
                        result: { isValid: false },
                        isValid: false,
                        isTouched: false,
                        isValidating: false,
                    },
                })),
            touch: () =>
                setStates((prev) => {
                    const current = prev[name];
                    if (current.isTouched) return prev;
                    const result = current.value
                        ? latestFieldsRef.current[name](current.value)
                        : { isValid: false, error: 'Value is required' };
                    return {
                        ...prev,
                        [name]: { ...current, isTouched: true, result, isValid: result.isValid },
                    };
                }),
        };
    }, [states, initialValue, validateField]);

    const validateAll = useCallback((): boolean => {
        let allValid = true;
        setStates((prev) => {
            const next = { ...prev };
            for (const name of fieldNames) {
                const current = next[name];
                const result = current.value
                    ? latestFieldsRef.current[name](current.value)
                    : { isValid: false, error: 'Value is required' };
                if (!result.isValid) allValid = false;
                next[name] = { ...current, isTouched: true, result, isValid: result.isValid };
            }
            return next;
        });
        return allValid;
    }, [fieldNames]);

    const resetAll = useCallback(() => {
        setStates((prev) => {
            const next = { ...prev };
            for (const name of fieldNames) {
                next[name] = {
                    value: initialValue,
                    result: { isValid: false },
                    isValid: false,
                    isTouched: false,
                    isValidating: false,
                };
            }
            return next;
        });
    }, [fieldNames, initialValue]);

    const isAllValid = fieldNames.every((name) => states[name]?.isValid);
    const firstError = fieldNames.map((name) => states[name]?.result.error).find(Boolean);

    return {
        getField: makeField,
        validateAll,
        resetAll,
        isAllValid,
        firstError,
    };
}
