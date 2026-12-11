import {useDispatch, useSelector} from 'react-redux';
import {Link, useNavigate} from 'react-router';
import {useTranslation} from 'react-i18next';
import {useLoginMutation} from '../../entities/user/api';
import {CredentialsForm} from '../../features/auth/CredentialsForm';
import {selectSessionExpired, sessionRestored} from '../../shared/api/session';
import {hasStatus} from '../../shared/lib/apiError';
import {Card} from '../../shared/ui/Card';
import {Page} from '../../shared/ui/Page';
import {Notice} from '../../shared/ui/Status';
import styles from '../auth.module.css';

export function LoginPage() {
  const {t} = useTranslation();
  const navigate = useNavigate();
  const [login, {isLoading, error}] = useLoginMutation();
  const dispatch = useDispatch();
  const sessionEnded = useSelector(selectSessionExpired);

  return (
    <Page narrow>
      <Card>
        <h1 className={styles.title}>{t('login.title')}</h1>
        <p className={styles.intro}>{t('login.intro')}</p>
        {sessionEnded && !error && <Notice message={t('auth.sessionExpired')} />}
        <CredentialsForm
          submitLabel={t('login.submit')}
          submitting={isLoading}
          formError={
            error
              ? hasStatus(error, 401)
                ? t('auth.invalidCredentials')
                : t('app.error')
              : undefined
          }
          onSubmit={(credentials) => {
            login(credentials)
              .unwrap()
              .then(() => {
                dispatch(sessionRestored());
                navigate('/');
              })
              .catch(() => undefined);
          }}
        />
        <p className={styles.switch}>
          {t('login.noAccount')}
          <Link to="/register">{t('login.toRegister')}</Link>
        </p>
      </Card>
    </Page>
  );
}
