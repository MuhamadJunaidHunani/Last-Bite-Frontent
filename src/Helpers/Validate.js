// Quick checks for the user; the backend validates everything again
const emailPattern = /^\S+@\S+\.\S+$/;
const phonePattern = /^\+?[0-9\s\-()]{7,20}$/;

export const isEmail = (value) => emailPattern.test(value.trim());
export const isPhone = (value) => phonePattern.test(value.trim());

export const validateLogin = ({ email, password }) => {
  const errors = {};
  if (!isEmail(email)) errors.email = 'Enter a valid email address';
  if (!password) errors.password = 'Enter your password';
  return errors;
};

export const validateAccount = ({ name, email, password, phone }, { needsPhone = false } = {}) => {
  const errors = validateLogin({ email, password });
  if (name.trim().length < 2) errors.name = 'Enter at least 2 characters';
  if (password && password.length < 8) errors.password = 'Use at least 8 characters';
  if (needsPhone && !isPhone(phone)) errors.phone = 'Enter a valid phone number';
  return errors;
};

export const validateLocation = ({ address = '', city = '' }, { needsAddress = false } = {}) => {
  const errors = {};
  if (needsAddress && address.trim().length < 5) errors.address = 'Enter the full address';
  if (city.trim().length < 2) errors.city = 'Enter your city';
  return errors;
};
