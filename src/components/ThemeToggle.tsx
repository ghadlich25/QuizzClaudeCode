import type { Theme } from '../hooks/useTheme';
import { strings } from '../i18n/pt-BR';

interface Props {
  theme: Theme;
  onToggle: () => void;
}

export function ThemeToggle({ theme, onToggle }: Props) {
  const label = theme === 'dark' ? strings.header.themeToLight : strings.header.themeToDark;
  return (
    <button
      type="button"
      className="btn-secondary px-3"
      onClick={onToggle}
      aria-label={label}
      title={label}
    >
      <span aria-hidden="true">{theme === 'dark' ? '☀' : '☾'}</span>
    </button>
  );
}
