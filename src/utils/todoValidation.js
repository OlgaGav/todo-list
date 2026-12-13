export function isValidTodoTitle(title) {
  return title.trim() !== "";
}

export function isValidEmail(email) {
  if (typeof email !== 'string') return false;
  const trimmedEmail = email.trim();
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(trimmedEmail);
}
