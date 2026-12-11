import {useId, useState} from 'react';
import {useTranslation} from 'react-i18next';
import styles from './TextField.module.css';

type Props = {
  label: string;
  value: string;
  onChange: (value: string) => void;
  error?: string;
  optional?: boolean;
  multiline?: boolean;
  type?: 'text' | 'password';
  autoComplete?: string;
};

export function TextField({
  label,
  value,
  onChange,
  error,
  optional = false,
  multiline = false,
  type = 'text',
  autoComplete,
}: Props) {
  const {t} = useTranslation();
  const id = useId();
  const errorId = `${id}-error`;
  const [revealed, setRevealed] = useState(false);
  const common = {
    id,
    value,
    onChange: (event: {target: {value: string}}) => onChange(event.target.value),
    'aria-invalid': Boolean(error),
    'aria-describedby': error ? errorId : undefined,
    autoComplete,
  };

  return (
    <div className={`${styles.field} ${error ? styles.invalid : ''}`}>
      <label htmlFor={id} className={styles.label}>
        {!optional && (
          <i className={styles.required} aria-hidden="true">
            *{' '}
          </i>
        )}
        {label}
      </label>
      <div className={styles.input}>
        {multiline ? (
          <textarea {...common} />
        ) : (
          <input {...common} type={type === 'password' && !revealed ? 'password' : 'text'} />
        )}
        {type === 'password' && (
          <button
            type="button"
            className={styles.eye}
            aria-label={revealed ? t('auth.hidePassword') : t('auth.showPassword')}
            onClick={() => setRevealed(!revealed)}
          >
            {revealed ? '🙈' : '👁'}
          </button>
        )}
      </div>
      {error && (
        <p id={errorId} className={styles.error}>
          {error}
        </p>
      )}
    </div>
  );
}
