import {Link, useNavigate} from 'react-router';
import {useTranslation} from 'react-i18next';
import {useRegisterMutation} from '../../entities/user/api';
import {CredentialsForm} from '../../features/auth/CredentialsForm';
import {hasStatus} from '../../shared/lib/apiError';
import {Card} from '../../shared/ui/Card';
import {Page} from '../../shared/ui/Page';
import styles from '../auth.module.css';

export function RegisterPage() {
  const {t} = useTranslation();
  const navigate = useNavigate();
  const [register, {isLoading, error}] = useRegisterMutation();

  return (
    <Page narrow>
      <Card>
        <h1 className={styles.title}>{t('register.title')}</h1>
        <p className={styles.intro}>{t('register.intro')}</p>
        <CredentialsForm
          submitLabel={t('register.submit')}
          newPassword
          submitting={isLoading}
          error={error}
          formError={error && !hasStatus(error, 422) ? t('app.error') : undefined}
          onSubmit={(credentials) => {
            register(credentials)
              .unwrap()
              .then(() => navigate('/'))
              .catch(() => undefined);
          }}
        />
        <p className={styles.switch}>
          {t('register.haveAccount')}
          <Link to="/login">{t('register.toLogin')}</Link>
        </p>
      </Card>
    </Page>
  );
}
