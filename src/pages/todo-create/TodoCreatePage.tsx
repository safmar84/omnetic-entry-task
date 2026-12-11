import {useNavigate} from 'react-router';
import {useTranslation} from 'react-i18next';
import {useCreateTodoMutation} from '../../entities/todo/api';
import {UserBar} from '../../features/auth/UserBar';
import {TodoForm} from '../../features/todo-form/TodoForm';
import {hasStatus} from '../../shared/lib/apiError';
import {Card} from '../../shared/ui/Card';
import {Page} from '../../shared/ui/Page';
import {ErrorMessage} from '../../shared/ui/Status';
import {BackButton} from '../BackButton';
import styles from '../todo.module.css';

export function TodoCreatePage() {
  const {t} = useTranslation();
  const navigate = useNavigate();
  const [createTodo, {isLoading, error}] = useCreateTodoMutation();

  return (
    <Page aside={<UserBar />}>
      <Card>
        <div className={styles.formHead}>
          <BackButton to="/" />
          <h1 className={styles.title}>{t('form.newTitle')}</h1>
        </div>
        {error && !hasStatus(error, 422) && <ErrorMessage />}
        <TodoForm
          submitLabel={t('form.create')}
          cancelLabel={t('form.cancel')}
          submitting={isLoading}
          error={error}
          onCancel={() => navigate('/')}
          onSubmit={(input) => {
            createTodo(input)
              .unwrap()
              .then(() => navigate('/'))
              .catch(() => undefined);
          }}
        />
      </Card>
    </Page>
  );
}
