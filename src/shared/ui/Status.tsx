import {useTranslation} from 'react-i18next';
import {Button} from './Button';
import styles from './Status.module.css';

export function Loading() {
  const {t} = useTranslation();

  return (
    <p className={styles.loading} role="status">
      {t('app.loading')}
    </p>
  );
}

type ErrorProps = {
  message?: string;
  onRetry?: () => void;
};

/** Neutral information, for example why the user is on the login page. */
export function Notice({message}: {message: string}) {
  return (
    <p className={styles.notice} role="status">
      {message}
    </p>
  );
}

/** A failed request: says what went wrong and offers to try again. */
export function ErrorMessage({message, onRetry}: ErrorProps) {
  const {t} = useTranslation();

  return (
    <div className={styles.error} role="alert">
      <span>{message ?? t('app.error')}</span>
      {onRetry && (
        <Button variant="ghost" onClick={onRetry}>
          {t('app.retry')}
        </Button>
      )}
    </div>
  );
}
