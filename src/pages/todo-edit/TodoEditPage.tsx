import {useNavigate, useParams} from 'react-router';
import {useTranslation} from 'react-i18next';
import {useTodoQuery, useUpdateTodoMutation} from '../../entities/todo/api';
import {UserBar} from '../../features/auth/UserBar';
import {TodoForm} from '../../features/todo-form/TodoForm';
import {hasStatus} from '../../shared/lib/apiError';
import {Card} from '../../shared/ui/Card';
import {Page} from '../../shared/ui/Page';
import {ErrorMessage, Loading} from '../../shared/ui/Status';
import {BackButton} from '../BackButton';
import styles from '../todo.module.css';

export function TodoEditPage() {
  const {t} = useTranslation();
  const navigate = useNavigate();
  const {key = ''} = useParams();
  const {data: todo, isLoading, error: loadError, refetch} = useTodoQuery(key);
  const [updateTodo, {isLoading: saving, error}] = useUpdateTodoMutation();

  return (
    <Page aside={<UserBar />}>
      <Card>
        {isLoading && <Loading />}
        {loadError &&
          (hasStatus(loadError, 404) ? (
            <ErrorMessage message={t('todo.notFound')} onRetry={() => navigate('/')} />
          ) : (
            <ErrorMessage onRetry={refetch} />
          ))}
        {todo && (
          <>
            <div className={styles.formHead}>
              <BackButton to={`/todos/${todo.key}`} />
              <h1 className={styles.title}>{todo.title}</h1>
              <span className={styles.key}>{todo.key}</span>
            </div>
            {error && !hasStatus(error, 422) && <ErrorMessage />}
            <TodoForm
              initial={{title: todo.title, description: todo.description ?? ''}}
              submitLabel={t('form.save')}
              cancelLabel={t('form.discard')}
              submitting={saving}
              error={error}
              onCancel={() => navigate(`/todos/${todo.key}`)}
              onSubmit={(changes) => {
                updateTodo({key: todo.key, changes})
                  .unwrap()
                  .then(() => navigate(`/todos/${todo.key}`))
                  .catch(() => undefined);
              }}
            />
          </>
        )}
      </Card>
    </Page>
  );
}
