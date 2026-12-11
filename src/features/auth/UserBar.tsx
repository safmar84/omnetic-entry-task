import {useNavigate} from 'react-router';
import {useTranslation} from 'react-i18next';
import {useLogoutMutation, useMeQuery} from '../../entities/user/api';
import styles from './UserBar.module.css';

/** The logged-in user in the top bar, with a way to log out. */
export function UserBar() {
  const {t} = useTranslation();
  const navigate = useNavigate();
  const {data: user} = useMeQuery();
  const [logout, {isLoading}] = useLogoutMutation();

  if (!user) {
    return null;
  }

  return (
    <div className={styles.user}>
      <span className={styles.avatar} aria-hidden="true">
        {user.username.slice(0, 2).toUpperCase()}
      </span>
      {user.username}
      <button
        type="button"
        className={styles.logout}
        disabled={isLoading}
        onClick={() => {
          logout()
            .unwrap()
            .then(() => navigate('/login'))
            .catch(() => navigate('/login'));
        }}
      >
        {t('auth.logout')}
      </button>
    </div>
  );
}
