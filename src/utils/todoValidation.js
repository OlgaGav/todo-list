import { TODO_TITLE_MAX_LENGTH, EMAIL_MAX_LENGTH } from "@/utils/constants";

export function isValidTodoTitle(title) {
  if (title.trim().length > TODO_TITLE_MAX_LENGTH) return false;
  return title.trim() !== "";
}

export function isValidEmail(email) {
  if (typeof email !== "string") return false;
  const trimmedEmail = email.trim();
  if (trimmedEmail.length > EMAIL_MAX_LENGTH) return false;
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(trimmedEmail);
}
