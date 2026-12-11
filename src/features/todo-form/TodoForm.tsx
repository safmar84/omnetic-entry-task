import {type FormEvent, useState} from 'react';
import {useTranslation} from 'react-i18next';
import type {TodoInput} from '../../entities/todo/api';
import {fieldError} from '../../shared/lib/apiError';
import {Button} from '../../shared/ui/Button';
import {TextField} from '../../shared/ui/TextField';
import styles from './TodoForm.module.css';

type Props = {
  initial?: TodoInput;
  submitLabel: string;
  cancelLabel: string;
  submitting: boolean;
  error?: unknown;
  onSubmit: (input: TodoInput) => void;
  onCancel: () => void;
};

/** Task name and description, shared by the create and edit pages. */
export function TodoForm({
  initial,
  submitLabel,
  cancelLabel,
  submitting,
  error,
  onSubmit,
  onCancel,
}: Props) {
  const {t} = useTranslation();
  const [title, setTitle] = useState(initial?.title ?? '');
  const [description, setDescription] = useState(initial?.description ?? '');
  const [touched, setTouched] = useState(false);

  const submit = (event: FormEvent) => {
    event.preventDefault();
    setTouched(true);
    if (title.trim()) {
      onSubmit({title: title.trim(), description: description.trim()});
    }
  };

  return (
    <form onSubmit={submit} noValidate>
      <TextField
        label={t('form.name')}
        value={title}
        onChange={setTitle}
        error={touched && !title.trim() ? t('field.mandatory') : fieldError(error, 'title')}
      />
      <TextField
        label={t('form.description')}
        value={description}
        onChange={setDescription}
        optional
        multiline
        error={fieldError(error, 'description')}
      />
      <div className={styles.actions}>
        <Button variant="ghost" onClick={onCancel}>
          {cancelLabel}
        </Button>
        <Button type="submit" disabled={submitting}>
          {submitLabel} →
        </Button>
      </div>
    </form>
  );
}
