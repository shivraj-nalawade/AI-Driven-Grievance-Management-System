// Form validation rule type
export interface ValidationRule {
  validate: (value: any) => boolean;
  message: string;
}

// Common form data structure
export interface FormData {
  [key: string]: any;
}

// Form error structure
export interface FormErrors {
  [key: string]: string;
}

// Form submission state
export interface FormSubmissionState {
  isLoading: boolean;
  error?: string;
  success: boolean;
}
