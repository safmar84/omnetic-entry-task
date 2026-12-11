import styles from './Checkbox.module.css';

type Props = {
  checked: boolean;
  label: string;
  onChange: () => void;
  disabled?: boolean;
};

/** A round checkbox as in the prototype. The label is for screen readers. */
export function Checkbox({checked, label, onChange, disabled}: Props) {
  return (
    <button
      type="button"
      role="checkbox"
      aria-checked={checked}
      aria-label={label}
      className={`${styles.box} ${checked ? styles.on : ''}`}
      onClick={(event) => {
        event.stopPropagation();
        onChange();
      }}
      disabled={disabled}
    />
  );
}
