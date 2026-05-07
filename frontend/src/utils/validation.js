export function validateName(name) {
  if (!name || name.length < 20 || name.length > 60) {
    return 'Name must be between 20 and 60 characters';
  }
  return '';
}

export function validateEmail(email) {
  const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!email || !re.test(email)) {
    return 'Must be a valid email address';
  }
  return '';
}

export function validateAddress(address) {
  if (address && address.length > 400) {
    return 'Address must be at most 400 characters';
  }
  return '';
}

export function validatePassword(password) {
  if (!password || password.length < 8 || password.length > 16) {
    return 'Password must be between 8 and 16 characters';
  }
  if (!/[A-Z]/.test(password)) {
    return 'Password must contain at least one uppercase letter';
  }
  if (!/[!@#$%^&*(),.?":{}|<>]/.test(password)) {
    return 'Password must contain at least one special character';
  }
  return '';
}

export function validateRating(rating) {
  const num = parseInt(rating);
  if (isNaN(num) || num < 1 || num > 5) {
    return 'Rating must be between 1 and 5';
  }
  return '';
}
