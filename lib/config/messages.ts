export const API_MESSAGES = {
  NETWORK_ERROR: {
    title: 'Connection Error',
    description: 'Unable to connect to the server. Please check your connection and try again.',
  },
  SERVER_ERROR: {
    title: 'Server Error',
    description: 'An unexpected server error occurred. Please try again later.',
  },
  SESSION_EXPIRED: {
    title: 'Session Expired',
    description: 'Your session has expired. Please sign in again.',
  },
  ACCESS_DENIED: {
    title: 'Access Denied',
    description: "You don't have permission to access this resource.",
  },
  NOT_FOUND: { title: 'Not Found', description: 'The requested resource was not found.' },
  VALIDATION_ERROR: {
    title: 'Validation Error',
    description: 'Please check your input and try again.',
  },
  UNKNOWN_ERROR: { title: 'Error', description: 'An unexpected error occurred. Please try again.' },
  INVALID_RESPONSE: { title: 'Error', description: 'Invalid response from server.' },
}

export const VALIDATION_MESSAGES = {
  EMAIL: {
    REQUIRED: 'Please enter a valid email address',
    INVALID: 'Invalid email address',
  },
  PASSWORD: {
    MIN_LENGTH: 'Password must be at least 8 characters',
    UPPERCASE: 'Password must contain at least one uppercase letter',
    LOWERCASE: 'Password must contain at least one lowercase letter',
    NUMBER: 'Password must contain at least one number',
    SPECIAL: 'Password must contain at least one special character',
    MATCH: "Passwords don't match",
  },
  FIRSTNAME: {
    MIN_LENGTH: 'First name must be at least 1 characters',
    MAX_LENGTH: 'First name must be less than 50 characters',
  },
  LASTNAME: {
    MIN_LENGTH: 'Last name must be at least 1 characters',
    MAX_LENGTH: 'Last name must be less than 50 characters',
  },
  COMPANY: {
    MIN_LENGTH: 'Company name must be at least 2 characters',
    MAX_LENGTH: 'Company name must be less than 100 characters',
  },
  DESIGNATION: {
    MIN_LENGTH: 'Designation must be at least 2 characters',
    MAX_LENGTH: 'Designation must be less than 100 characters',
  },
  OTP: { LENGTH: 'Please enter a valid 4-digit code' },
}