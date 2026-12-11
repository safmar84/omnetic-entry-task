import {useNavigate} from 'react-router';
import {useTranslation} from 'react-i18next';
import {
  type Todo,
  useDeleteTodoMutation,
  useTodosQuery,
  useUpdateTodoMutation,
} from '../../entities/todo/api';
import {TodoItem} from '../../entities/todo/ui/TodoItem';
import {useCurrentUser} from '../../entities/user/api';
import {UserBar} from '../../features/auth/UserBar';
import {parseApiError} from '../../shared/lib/apiError';
import {Button} from '../../shared/ui/Button';
import {Card} from '../../shared/ui/Card';
import {Page} from '../../shared/ui/Page';
import {ErrorMessage, Loading} from '../../shared/ui/Status';
import styles from '../todo.module.css';

export function TodoListPage() {
  const {t} = useTranslation();
  const navigate = useNavigate();
  const {user} = useCurrentUser();
  const {data: todos, isLoading, error, refetch} = useTodosQuery();
  const [updateTodo, update] = useUpdateTodoMutation();
  const [deleteTodo, removal] = useDeleteTodoMutation();
  const actionError = update.error ?? removal.error;
  const today = new Date().toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });

  const open = todos?.filter((todo) => !todo.completed) ?? [];
  const done = todos?.filter((todo) => todo.completed) ?? [];
  const busy = update.isLoading || removal.isLoading;

  const item = (todo: Todo) => {
    const toggle = () => updateTodo({key: todo.key, changes: {completed: !todo.completed}});

    return (
      <TodoItem
        key={todo.key}
        todo={todo}
        busy={busy}
        onOpen={() => navigate(`/todos/${todo.key}`)}
        onToggle={toggle}
        actions={[
          {label: todo.completed ? t('todo.markIncomplete') : t('todo.complete'), onSelect: toggle},
          {label: t('todo.edit'), onSelect: () => navigate(`/todos/${todo.key}/edit`)},
          {label: t('todo.delete'), onSelect: () => deleteTodo(todo.key), danger: true},
        ]}
      />
    );
  };

  return (
    <Page aside={<UserBar />}>
      <Card>
        <div className={styles.head}>
          <div>
            <h1 className={styles.title}>{t('list.greeting', {name: user?.username ?? ''})}</h1>
            <p className={styles.date}>{today}</p>
          </div>
          <Button onClick={() => navigate('/todos/new')}>{t('list.add')} +</Button>
        </div>

        {actionError && <ErrorMessage message={parseApiError(actionError)?.message} />}
        {isLoading && <Loading />}
        {error && <ErrorMessage onRetry={refetch} />}

        {todos &&
          (open.length ? (
            <div className={styles.section}>
              <h2>{t('list.todo')}</h2>
              <ul>{open.map(item)}</ul>
            </div>
          ) : (
            <div className={styles.empty}>
              <strong>{t('list.emptyTitle')}</strong>
              <span>{t('list.emptyText')}</span>
            </div>
          ))}
        {done.length > 0 && (
          <div className={styles.section}>
            <h2>{t('list.completed')}</h2>
            <ul>{done.map(item)}</ul>
          </div>
        )}
      </Card>
    </Page>
  );
}
