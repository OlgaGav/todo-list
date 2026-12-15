import styles from './style.module.css'

function TextInputWithLabel({ elementId, labelText, onChange, ref, value, maxLength=300 }) {
  return (
    <div className={styles.field}>
      <label htmlFor={elementId}>{labelText}</label>
      <input
        type="text"
        id={elementId}
        ref={ref}
        value={value}
        onChange={onChange}
        maxLength={maxLength}
      />
    </div>
  );
}

export default TextInputWithLabel;
