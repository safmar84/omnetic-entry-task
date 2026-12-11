import type {ReactNode} from 'react';
import logo from '../../assets/logo-wordmark.svg';
import styles from './Page.module.css';

type Props = {
  children: ReactNode;
  /** Shown in the top bar, right of the logo. */
  aside?: ReactNode;
  /** Centred narrow layout for the login and register pages. */
  narrow?: boolean;
};

export function Page({children, aside, narrow = false}: Props) {
  return (
    <div className={styles.wrap}>
      <header className={narrow ? styles.logoCentered : styles.top}>
        <img src={logo} alt="Zentask" className={styles.logo} />
        {aside}
      </header>
      <main className={narrow ? styles.narrow : undefined}>{children}</main>
    </div>
  );
}
