// src/components/common/Typewriter.jsx — texte(s) tapé(s) à la machine avec curseur
import { useTypewriter } from '../../hooks/useTypewriter';

const Typewriter = ({ texts, className = '', cursorClassName = 'bg-current', ...options }) => {
  const { text, typing } = useTypewriter(texts, options);
  return (
    <span className={className}>
      <span aria-live="off">{text}</span>
      <span
        aria-hidden="true"
        className={`ml-1 inline-block h-[0.9em] w-[3px] translate-y-[0.1em] rounded-sm align-baseline ${cursorClassName} ${typing ? '' : 'animate-blink'}`}
      />
    </span>
  );
};

export default Typewriter;
