import {useNavigate} from 'react-router';
import {useTranslation} from 'react-i18next';
import styles from './todo.module.css';

export function BackButton({to}: {to: string}) {
  const {t} = useTranslation();
  const navigate = useNavigate();

  return (
    <button
      type="button"
      className={styles.back}
      aria-label={t('app.back')}
      onClick={() => navigate(to)}
    >
      ←
    </button>
  );
}
