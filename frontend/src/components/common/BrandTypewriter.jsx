// src/components/common/BrandTypewriter.jsx
// « Contrôle présence » tapé à la machine, en boucle. Le dégradé de couleurs s'applique à TOUT le texte.
import { useTypewriter } from '../../hooks/useTypewriter';

const FULL = 'Contrôle présence';

const BrandTypewriter = ({ className = 'text-lg', animate = true }) => {
  const { text, typing } = useTypewriter([FULL], { typeSpeed: 95, deleteSpeed: 45, pause: 2600 });
  const shown = animate ? text : FULL;

  return (
    <span className={`relative inline-block font-extrabold leading-tight tracking-tight ${className}`} aria-label={FULL}>
      {/* copie invisible : réserve la place pour que la mise en page ne bouge pas pendant la frappe */}
      <span aria-hidden="true" className="invisible block">{FULL}</span>
      <span
        aria-hidden="true"
        className="absolute inset-0 animate-gradient-shift bg-gradient-to-r from-theme-600 via-fuchsia-500 to-amber-500 bg-[length:200%_200%] bg-clip-text text-transparent"
      >
        {shown}
        {animate && (
          <span className={`ml-0.5 inline-block h-[1em] w-[2px] translate-y-[2px] bg-fuchsia-500 align-baseline ${typing ? '' : 'animate-blink'}`} />
        )}
      </span>
    </span>
  );
};

export default BrandTypewriter;
