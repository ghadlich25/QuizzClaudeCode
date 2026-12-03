export const NICKNAME_MIN = 2;
export const NICKNAME_MAX = 20;

export function isValidNickname(value: string): boolean {
  const trimmed = value.trim();
  return trimmed.length >= NICKNAME_MIN && trimmed.length <= NICKNAME_MAX;
}
