export const CopyContact = ({ title, value, href, open }) => {
  const [state, setState] = useState("Copy");

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(value);
      setState("Copied");
    } catch {
      setState("Select and copy");
    }
    setTimeout(() => setState("Copy"), 2000);
  };

  return (
    <div className="mp-contact not-prose">
      <div>
        <p>{title}</p>
        <p className="mp-contact-value">{value}</p>
      </div>
      <div className="mp-contact-actions">
        <button type="button" onClick={copy} aria-label={`Copy ${value}`}><span aria-live="polite">{state}</span></button>
        <a href={href} target="_blank" rel="noreferrer">{open}</a>
      </div>
    </div>
  );
};
