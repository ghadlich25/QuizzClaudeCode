import { useId, useState, type CSSProperties, type FormEvent } from 'react';
import { isValidNickname, NICKNAME_MAX } from '../domain/nickname';
import { strings } from '../i18n/pt-BR';

interface Props {
  initialNickname: string;
  onStart: (nickname: string) => void;
  onLeaderboard: () => void;
}

const command = strings.home.command;
const typedStyle = {
  '--typed-width': `${command.length}ch`,
  '--typed-steps': command.length,
} as CSSProperties;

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
    <section className="space-y-12" aria-labelledby="home-title">
      <header className="space-y-5">
        <p className="prompt" aria-hidden="true">
          <span className="typed" style={typedStyle}>
            {command}
          </span>
        </p>
        <h1 id="home-title" className="display cursor text-[clamp(2.4rem,9vw,4.6rem)]">
          {strings.appTitle}
        </h1>
        <p className="max-w-[34ch] text-lg text-muted">{strings.home.subtitle}</p>
      </header>

      <form onSubmit={handleSubmit} className="max-w-xl space-y-2" noValidate>
        <label htmlFor={inputId} className="block font-mono text-sm font-semibold">
          {strings.home.nicknameLabel}
        </label>
        <div className="flex flex-col gap-3 sm:flex-row">
          <input
            id={inputId}
            type="text"
            value={nickname}
            onChange={(e) => setNickname(e.target.value)}
            maxLength={NICKNAME_MAX + 10}
            autoComplete="nickname"
            spellCheck={false}
            placeholder={strings.home.nicknamePlaceholder}
            aria-describedby={hintId}
            aria-invalid={nickname.length > 0 && !valid}
            className="min-h-[48px] flex-1 rounded-[3px] border-2 border-border bg-surface px-3 font-mono text-base text-fg placeholder:text-muted/70 focus:border-accent"
          />
          <button type="submit" className="btn-primary min-h-[48px] px-6" disabled={!valid}>
            {strings.home.start}
            <span className="key" aria-hidden="true">
              ⏎
            </span>
          </button>
        </div>
        <p id={hintId} className="text-sm text-muted">
          {strings.home.nicknameHint}
        </p>
      </form>

      <section aria-labelledby="rules-title" className="space-y-3">
        <h2 id="rules-title" className="sr-only">
          {strings.home.rulesTitle}
        </h2>
        <p className="prompt">{strings.home.helpCommand}</p>
        <dl className="grid max-w-xl grid-cols-[minmax(4.5rem,auto)_1fr] gap-x-6 gap-y-2 pl-4">
          {strings.home.rules.map((rule) => (
            <div key={rule.key} className="contents">
              <dt className="whitespace-pre font-mono text-sm font-semibold text-accent">
                {rule.key}
              </dt>
              <dd>{rule.text}</dd>
            </div>
          ))}
        </dl>
      </section>

      <button type="button" className="btn-quiet" onClick={onLeaderboard}>
        {strings.home.leaderboard}
      </button>
    </section>
  );
}
