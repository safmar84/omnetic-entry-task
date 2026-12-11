import {useTranslation} from 'react-i18next';
import {Checkbox} from '../../../shared/ui/Checkbox';
import {Menu, type MenuItem} from '../../../shared/ui/Menu';
import type {Todo} from '../api';
import styles from './TodoItem.module.css';

type Props = {
  todo: Todo;
  busy: boolean;
  onOpen: () => void;
  onToggle: () => void;
  actions: MenuItem[];
};

/** One row of the list: checkbox, title with key, short description and quick actions. */
export function TodoItem({todo, busy, onOpen, onToggle, actions}: Props) {
  const {t} = useTranslation();

  return (
    <li className={`${styles.item} ${todo.completed ? styles.done : ''}`}>
      <Checkbox
        checked={todo.completed}
        label={t('todo.toggle', {title: todo.title})}
        onChange={onToggle}
        disabled={busy}
      />
      <button type="button" className={styles.body} onClick={onOpen}>
        <span className={styles.title}>
          {todo.title}
          <span className={styles.key}>{todo.key}</span>
        </span>
        {todo.description && <span className={styles.description}>{todo.description}</span>}
      </button>
      <Menu label={t('todo.more', {title: todo.title})} items={actions} />
    </li>
  );
}
