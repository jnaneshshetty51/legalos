import * as React from "react"
import { Input as InputPrimitive } from "@base-ui/react/input"
import { Check, AlertCircle } from "lucide-react"

import { cn } from "@/lib/utils"
import { useValidation } from "@/hooks/useValidation"
import type { ValidationResult } from "@/lib/validations"

export interface ValidatedInputProps extends Omit<React.ComponentProps<"input">, 'onChange' | 'value'> {
  /** Validation function */
  validator?: (value: string) => ValidationResult;
  /** Format hint to display below input */
  formatHint?: string;
  /** Whether to show success indicator */
  showSuccess?: boolean;
  /** Whether to show error indicator */
  showError?: boolean;
  /** Debounce validation in ms */
  debounceMs?: number;
  /** Controlled value */
  value?: string;
  /** Controlled onChange */
  onChange?: (value: string) => void;
  /** Callback when validation state changes */
  onValidationChange?: (result: ValidationResult) => void;
}

/**
 * Input component with built-in validation support
 * 
 * Features:
 * - Real-time validation on blur
 * - Error message display below input
 * - Success indicator (green checkmark) when valid
 * - Format helper text
 * 
 * @example
 * ```tsx
 * <ValidatedInput
 *   validator={validateCIN}
 *   formatHint="Format: L01100KA2010PTC096543"
 *   placeholder="Enter CIN"
 *   onValidationChange={(result) => console.log(result)}
 * />
 * ```
 */
function ValidatedInput({
  className,
  type,
  validator,
  formatHint,
  showSuccess = true,
  showError = true,
  debounceMs = 300,
  value: controlledValue,
  onChange,
  onValidationChange,
  onBlur,
  ...props
}: ValidatedInputProps) {
  // Internal state for uncontrolled mode
  const internalValidation = useValidation(validator || ((v: string) => ({ isValid: true })), {
    initialValue: controlledValue || '',
    debounceMs,
  });

  // Determine if controlled or uncontrolled
  const isControlled = controlledValue !== undefined;

  // Use controlled value if provided, otherwise use internal
  const displayValue = isControlled ? controlledValue : internalValidation.value;

  // Handle value change
  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newValue = e.target.value;
    if (isControlled) {
      onChange?.(newValue);
    } else {
      internalValidation.setValue(newValue);
    }
  };

  // Handle blur - trigger validation
  const handleBlur = (e: React.FocusEvent<HTMLInputElement>) => {
    if (validator) {
      const result = isControlled ? validator(controlledValue || '') : internalValidation.validate();
      onValidationChange?.(result);
    }
    onBlur?.(e);
  };

  // Determine validation state for display
  const showErrorIndicator = showError && validator && internalValidation.isTouched && !internalValidation.isValid && displayValue.length > 0;
  const showSuccessIndicator = showSuccess && validator && internalValidation.isTouched && internalValidation.isValid;

  return (
    <div className="relative">
      <InputPrimitive
        type={type}
        data-slot="input"
        data-valid={showSuccessIndicator ? true : undefined}
        data-invalid={showErrorIndicator ? true : undefined}
        className={cn(
          "h-8 w-full min-w-0 rounded-lg border bg-transparent px-2.5 py-1 text-base transition-colors outline-none file:inline-flex file:h-6 file:border-0 file:bg-transparent file:text-sm file:font-medium file:text-foreground placeholder:text-muted-foreground disabled:pointer-events-none disabled:cursor-not-allowed disabled:bg-input/50 disabled:opacity-50",
          // Focus styles
          "focus-visible:ring-3 focus-visible:ring-ring/50",
          // Error styles
          showErrorIndicator && "aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20 border-destructive",
          // Success styles
          showSuccessIndicator && "border-green-500 focus-visible:border-ring",
          className
        )}
        value={displayValue}
        onChange={handleChange}
        onBlur={handleBlur}
        {...props}
      />

      {/* Success indicator */}
      {showSuccessIndicator && (
        <div className="absolute right-2 top-1/2 -translate-y-1/2 text-green-500">
          <Check className="h-4 w-4" />
        </div>
      )}

      {/* Error indicator */}
      {showErrorIndicator && (
        <div className="absolute right-2 top-1/2 -translate-y-1/2 text-destructive">
          <AlertCircle className="h-4 w-4" />
        </div>
      )}
    </div>
  );
}

/**
 * Wrapper component that adds validation display below input
 */
export interface ValidationInputWrapperProps extends ValidatedInputProps {
  /** Label for the input */
  label?: string;
  /** Error message to display */
  error?: string;
  /** Helper text to display */
  helperText?: string;
}

function ValidationInput({
  label,
  error,
  helperText,
  formatHint,
  className,
  ...props
}: ValidationInputWrapperProps) {
  return (
    <div className="flex flex-col gap-1">
      {label && (
        <label className="text-sm font-medium text-foreground">
          {label}
        </label>
      )}
      <ValidatedInput
        className={className}
        formatHint={formatHint}
        {...props}
      />
      {(error || helperText || formatHint) && (
        <div className="flex flex-col gap-0.5 text-xs">
          {error && (
            <span className="text-destructive">{error}</span>
          )}
          {!error && helperText && (
            <span className="text-muted-foreground">{helperText}</span>
          )}
          {!error && !helperText && formatHint && (
            <span className="text-muted-foreground">{formatHint}</span>
          )}
        </div>
      )}
    </div>
  );
}

/**
 * Company identifier input with pre-configured validation
 * Supports CIN, GSTIN, PAN, TAN, DIN
 */
export interface CompanyIdentifierInputProps extends Omit<ValidationInputWrapperProps, 'validator' | 'formatHint'> {
  /** Type of identifier to validate */
  identifierType: 'cin' | 'gstin' | 'pan' | 'tan' | 'din';
  /** Custom format hint (uses default if not provided) */
  customFormatHint?: string;
}

function Input({ className, type, ...props }: React.ComponentProps<"input">) {
  return (
    <InputPrimitive
      type={type}
      data-slot="input"
      className={cn(
        "h-8 w-full min-w-0 rounded-lg border border-input bg-transparent px-2.5 py-1 text-base transition-colors outline-none file:inline-flex file:h-6 file:border-0 file:bg-transparent file:text-sm file:font-medium file:text-foreground placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 disabled:pointer-events-none disabled:cursor-not-allowed disabled:bg-input/50 disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20 dark:bg-input/30 dark:disabled:bg-input/80 dark:aria-invalid:border-destructive/50 dark:aria-invalid:ring-destructive/40",
        className
      )}
      {...props}
    />
  )
}

function CompanyIdentifierInput({
  identifierType,
  customFormatHint,
  onValidationChange,
  ...props
}: CompanyIdentifierInputProps) {
  const [validationResult, setValidationResult] = React.useState<ValidationResult>({ isValid: false });

  // Import validators dynamically to avoid circular deps
  const [validators, setValidators] = React.useState<{
    cin: (v: string) => ValidationResult;
    gstin: (v: string) => ValidationResult;
    pan: (v: string) => ValidationResult;
    tan: (v: string) => ValidationResult;
    din: (v: string) => ValidationResult;
  } | null>(null);

  React.useEffect(() => {
    import('@/lib/validations').then((mod) => {
      setValidators({
        cin: mod.validateCIN,
        gstin: mod.validateGSTIN,
        pan: mod.validatePAN,
        tan: mod.validateTAN,
        din: mod.validateDIN,
      });
    });
  }, []);

  const formatHints: Record<string, () => string> = {
    cin: () => 'Format: L01100KA2010PTC096543 (21 characters)',
    gstin: () => 'Format: 29AABCU9603R1ZM (15 characters)',
    pan: () => 'Format: AABCU9603R (10 characters)',
    tan: () => 'Format: BLRP12345 (10 characters)',
    din: () => 'Format: 12345678 (8 digits)',
  };

  const handleValidationChange = React.useCallback((result: ValidationResult) => {
    setValidationResult(result);
    onValidationChange?.(result);
  }, [onValidationChange]);

  if (!validators) {
    return <ValidationInput {...props} />;
  }

  return (
    <ValidationInput
      validator={validators[identifierType]}
      formatHint={customFormatHint || formatHints[identifierType]?.() || ''}
      error={validationResult.error}
      onValidationChange={handleValidationChange}
      {...props}
    />
  );
}

export { Input, ValidatedInput, ValidationInput, CompanyIdentifierInput }
