import {useNavigate, useParams} from 'react-router';
import {useTranslation} from 'react-i18next';
import {useDeleteTodoMutation, useTodoQuery, useUpdateTodoMutation} from '../../entities/todo/api';
import {UserBar} from '../../features/auth/UserBar';
import {hasStatus, parseApiError} from '../../shared/lib/apiError';
import {Button} from '../../shared/ui/Button';
import {Card} from '../../shared/ui/Card';
import {Checkbox} from '../../shared/ui/Checkbox';
import {Page} from '../../shared/ui/Page';
import {ErrorMessage, Loading} from '../../shared/ui/Status';
import {BackButton} from '../BackButton';
import styles from '../todo.module.css';

export function TodoDetailPage() {
  const {t} = useTranslation();
  const navigate = useNavigate();
  const {key = ''} = useParams();
  const {data: todo, isLoading, error, refetch} = useTodoQuery(key);
  const [updateTodo, update] = useUpdateTodoMutation();
  const [deleteTodo, removal] = useDeleteTodoMutation();
  const actionError = update.error ?? removal.error;

  return (
    <Page aside={<UserBar />}>
      <Card>
        {isLoading && <Loading />}
        {error &&
          (hasStatus(error, 404) ? (
            <ErrorMessage message={t('todo.notFound')} onRetry={() => navigate('/')} />
          ) : (
            <ErrorMessage onRetry={refetch} />
          ))}
        {todo && (
          <>
            <div className={styles.formHead}>
              <BackButton to="/" />
              <h1 className={styles.title}>{todo.title}</h1>
              <span className={styles.key}>{todo.key}</span>
            </div>
            {actionError && <ErrorMessage message={parseApiError(actionError)?.message} />}
            <p className={styles.full}>
              {todo.description ?? <span className={styles.date}>{t('todo.noDescription')}</span>}
            </p>
            <div className={styles.actions}>
              <Button onClick={() => navigate(`/todos/${todo.key}/edit`)}>
                {t('todo.edit')} →
              </Button>
              <span className={styles.toggle}>
                <Checkbox
                  checked={todo.completed}
                  label={todo.completed ? t('todo.markIncomplete') : t('todo.markCompleted')}
                  onChange={() =>
                    updateTodo({key: todo.key, changes: {completed: !todo.completed}})
                  }
                  disabled={update.isLoading}
                />
                {todo.completed ? t('todo.markIncomplete') : t('todo.markCompleted')}
              </span>
              <Button
                variant="danger"
                disabled={removal.isLoading}
                onClick={() => {
                  deleteTodo(todo.key)
                    .unwrap()
                    .then(() => navigate('/'))
                    .catch(() => undefined);
                }}
              >
                {t('todo.delete')}
              </Button>
            </div>
          </>
        )}
      </Card>
    </Page>
  );
}
