import type { Theme } from '../hooks/useTheme';
import { strings } from '../i18n/pt-BR';

interface Props {
  theme: Theme;
  onToggle: () => void;
}

export function ThemeToggle({ theme, onToggle }: Props) {
  const label = theme === 'dark' ? strings.header.themeToLight : strings.header.themeToDark;
  return (
    <button type="button" className="btn-quiet no-underline" onClick={onToggle} aria-label={label}>
      <span aria-hidden="true">
        <span className="text-muted">{strings.header.themeLabel}=</span>
        {theme === 'dark' ? strings.header.themeDark : strings.header.themeLight}
      </span>
    </button>
  );
}
