// src/components/common/LevelSelect.jsx — sélecteur de niveau PARTAGÉ (étudiants, présences, cahier de texte…).
// S'appuie sur SelectMenu : clair en mode clair, sombre en mode sombre, indépendant de la couleur du thème.
import SelectMenu from './SelectMenu';

const LEVEL_OPTIONS = ['L1', 'L2', 'L3', 'M1', 'M2'].map((l) => ({ value: l, label: l }));

const LevelSelect = ({ value, onChange, name = 'niveau', disabled = false }) => (
  <SelectMenu className="mt-1" value={value} onChange={onChange} name={name} disabled={disabled} options={LEVEL_OPTIONS} placeholder="Sélectionner un niveau" />
);

export default LevelSelect;
