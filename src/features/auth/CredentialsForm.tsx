import {type FormEvent, useState} from 'react';
import {useTranslation} from 'react-i18next';
import type {Credentials} from '../../entities/user/api';
import {fieldError} from '../../shared/lib/apiError';
import {Button} from '../../shared/ui/Button';
import {ErrorMessage} from '../../shared/ui/Status';
import {TextField} from '../../shared/ui/TextField';

type Props = {
  submitLabel: string;
  newPassword?: boolean;
  submitting: boolean;
  /** Error of the last request, with field messages from the backend. */
  error?: unknown;
  /** A message for errors that do not belong to one field. */
  formError?: string;
  onSubmit: (credentials: Credentials) => void;
};

/** Username and password, shared by the login and register pages. */
export function CredentialsForm({
  submitLabel,
  newPassword = false,
  submitting,
  error,
  formError,
  onSubmit,
}: Props) {
  const {t} = useTranslation();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [touched, setTouched] = useState(false);
  const mandatory = t('field.mandatory');

  const submit = (event: FormEvent) => {
    event.preventDefault();
    setTouched(true);
    if (username.trim() && password) {
      onSubmit({username: username.trim(), password});
    }
  };

  return (
    <form onSubmit={submit} noValidate>
      {formError && <ErrorMessage message={formError} />}
      <TextField
        label={t('auth.username')}
        value={username}
        onChange={setUsername}
        autoComplete="username"
        error={touched && !username.trim() ? mandatory : fieldError(error, 'username')}
      />
      <TextField
        label={t('auth.password')}
        type="password"
        value={password}
        onChange={setPassword}
        autoComplete={newPassword ? 'new-password' : 'current-password'}
        error={touched && !password ? mandatory : fieldError(error, 'password')}
      />
      <Button type="submit" block disabled={submitting}>
        {submitLabel} →
      </Button>
    </form>
  );
}
