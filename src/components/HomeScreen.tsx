import { useId, useState, type FormEvent } from 'react';
import { isValidNickname, NICKNAME_MAX } from '../domain/nickname';
import { strings } from '../i18n/pt-BR';

interface Props {
  initialNickname: string;
  onStart: (nickname: string) => void;
  onLeaderboard: () => void;
}

export function HomeScreen({ initialNickname, onStart, onLeaderboard }: Props) {
  const [nickname, setNickname] = useState(initialNickname);
  const inputId = useId();
  const hintId = useId();
  const valid = isValidNickname(nickname);

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    if (valid) onStart(nickname.trim());
  };

  return (
    <section className="fade-in space-y-6" aria-labelledby="home-title">
      <div className="space-y-2">
        <h1 id="home-title" className="cursor-blink font-mono text-2xl font-bold sm:text-3xl">
          {strings.appTitle}
        </h1>
        <p className="text-muted">{strings.home.subtitle}</p>
      </div>

      <form onSubmit={handleSubmit} className="card space-y-4" noValidate>
        <div className="space-y-1">
          <label htmlFor={inputId} className="block font-mono text-sm font-semibold">
            {strings.home.nicknameLabel}
          </label>
          <input
            id={inputId}
            type="text"
            value={nickname}
            onChange={(e) => setNickname(e.target.value)}
            maxLength={NICKNAME_MAX + 10}
            autoComplete="nickname"
            placeholder={strings.home.nicknamePlaceholder}
            aria-describedby={hintId}
            aria-invalid={nickname.length > 0 && !valid}
            className="min-h-[44px] w-full rounded-md border border-border bg-bg px-3 font-mono text-fg placeholder:text-muted"
          />
          <p id={hintId} className="text-xs text-muted">
            {strings.home.nicknameHint}
          </p>
        </div>
        <button type="submit" className="btn-primary w-full" disabled={!valid}>
          {strings.home.start}
        </button>
      </form>

      <div className="card space-y-2">
        <h2 className="font-mono text-sm font-semibold">{strings.home.rulesTitle}</h2>
        <ul className="list-inside list-disc space-y-1 text-sm text-muted">
          {strings.home.rules.map((rule) => (
            <li key={rule}>{rule}</li>
          ))}
        </ul>
      </div>

      <button type="button" className="btn-secondary" onClick={onLeaderboard}>
        {strings.home.leaderboard}
      </button>
    </section>
  );
}
