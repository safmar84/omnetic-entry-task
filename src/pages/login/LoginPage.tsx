import {Link, useNavigate} from 'react-router';
import {useTranslation} from 'react-i18next';
import {useLoginMutation} from '../../entities/user/api';
import {CredentialsForm} from '../../features/auth/CredentialsForm';
import {hasStatus} from '../../shared/lib/apiError';
import {Card} from '../../shared/ui/Card';
import {Page} from '../../shared/ui/Page';
import styles from '../auth.module.css';

export function LoginPage() {
  const {t} = useTranslation();
  const navigate = useNavigate();
  const [login, {isLoading, error}] = useLoginMutation();

  return (
    <Page narrow>
      <Card>
        <h1 className={styles.title}>{t('login.title')}</h1>
        <p className={styles.intro}>{t('login.intro')}</p>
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
              .then(() => navigate('/'))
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
