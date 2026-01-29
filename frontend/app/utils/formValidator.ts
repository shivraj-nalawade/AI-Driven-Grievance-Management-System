import type { ValidationRule } from "./types";

// Form validation result
interface ValidationResult {
  isValid: boolean;
  errors: Record<string, string>;
}

// Validate a single field
export const validateField = (
  value: any,
  rules: ValidationRule[]
): string | undefined => {
  for (const rule of rules) {
    if (!rule.validate(value)) {
      return rule.message;
    }
  }
  return undefined;
};

// Validate entire form
export const validateForm = (
  formData: Record<string, any>,
  schema: Record<string, ValidationRule[]>
): ValidationResult => {
  const errors: Record<string, string> = {};

  Object.keys(schema).forEach((fieldName) => {
    const error = validateField(formData[fieldName], schema[fieldName]);
    if (error) {
      errors[fieldName] = error;
    }
  });

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
  };
};
