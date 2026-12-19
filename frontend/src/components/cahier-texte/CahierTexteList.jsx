// src/components/cahier-texte/CahierTexteList.jsx
import { useCallback, useEffect, useMemo, useState } from 'react';
import { PlusIcon } from '@heroicons/react/24/outline';
import { motion } from 'framer-motion';
import { toast } from 'react-toastify';
import CahierTexteModal from './CahierTexteModal';
import DeleteModal from '../common/DeleteModal';
import { ActionGroup } from '../common/ActionButtons';
import { BTN_ADD, FIELD, THEAD, TH } from '../common/buttons';
import EmptyState from '../common/EmptyState';
import FilterBanner from '../common/FilterBanner';
import LevelTabs from '../common/LevelTabs';
import PageLoader from '../common/PageLoader';
import Pager from '../common/Pager';
import ResetButton from '../common/ResetButton';
import { getCahiersTexteByNiveau, deleteCahierTexte, getEnseignants } from '../../services/api';

const ITEMS_PER_PAGE = 7;

const CahierTexteList = () => {
  const [cahiersTexte, setCahiersTexte] = useState([]);
  const [enseignants, setEnseignants] = useState([]);
  const [selectedLevel, setSelectedLevel] = useState('L1');
  const [filterDate, setFilterDate] = useState('');
  const [filterMatiere, setFilterMatiere] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  // Le loader ne s'affiche qu'à la toute première ouverture de la page
  const [firstLoad, setFirstLoad] = useState(true);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState('add');
  const [selected, setSelected] = useState(null);
  const [deleteItem, setDeleteItem] = useState(null);

  const loadCahiers = useCallback(async () => {
    try {
      const response = await getCahiersTexteByNiveau(selectedLevel);
      setCahiersTexte(response.data);
    } catch {
      toast.error('Erreur lors du chargement des cahiers de texte');
    } finally {
      setFirstLoad(false);
    }
  }, [selectedLevel]);

  useEffect(() => {
    loadCahiers();
  }, [loadCahiers]);

  useEffect(() => {
    getEnseignants()
      .then((r) => setEnseignants(r.data))
      .catch(() => toast.error('Erreur lors du chargement des enseignants'));
  }, []);

  const filtered = useMemo(
    () =>
      cahiersTexte.filter((c) => {
        const dateOk = !filterDate || new Date(c.date).toISOString().split('T')[0] === filterDate;
        const matiereOk = !filterMatiere || (c.matiere || '').toLowerCase().includes(filterMatiere.toLowerCase());
        return dateOk && matiereOk;
      }),
    [cahiersTexte, filterDate, filterMatiere]
  );

  useEffect(() => setCurrentPage(1), [filterDate, filterMatiere, selectedLevel]);

  const filtersActive = Boolean(filterDate || filterMatiere);
  const resetFilters = () => {
    setFilterDate('');
    setFilterMatiere('');
    setSelectedLevel('L1');
    setCurrentPage(1);
  };

  const totalPages = Math.ceil(filtered.length / ITEMS_PER_PAGE);
  const currentItems = filtered.slice((currentPage - 1) * ITEMS_PER_PAGE, currentPage * ITEMS_PER_PAGE);

  const openModal = (mode, item = null) => {
    setModalMode(mode);
    setSelected(item);
    setIsModalOpen(true);
  };

  // Appelée par la modale après l'animation d'opération : on recharge la liste.
  const handleSubmit = async (saved) => {
    setIsModalOpen(false);
    if (saved?.niveau && saved.niveau !== selectedLevel) setSelectedLevel(saved.niveau);
    else await loadCahiers();
  };

  // L'animation « Suppression en cours… » est gérée par DeleteModal ; on relance l'erreur pour l'afficher.
  const handleConfirmDelete = async () => {
    const id = deleteItem?.id;
    await deleteCahierTexte(id);
    setCahiersTexte((prev) => prev.filter((c) => c.id !== id));
  };

  if (firstLoad) return <PageLoader />;

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="p-1">
      <h1 className="mb-4 text-2xl font-bold">Listes des cahiers de texte</h1>

      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-3">
          <LevelTabs value={selectedLevel} onChange={setSelectedLevel} />
          <input type="date" value={filterDate} onChange={(e) => setFilterDate(e.target.value)} className={FIELD} aria-label="Filtrer par date" />
          <input type="text" value={filterMatiere} onChange={(e) => setFilterMatiere(e.target.value)} placeholder="Filtrer par matière" className={`${FIELD} w-full sm:w-56`} />
          <ResetButton onClick={resetFilters} disabled={!filtersActive && selectedLevel === 'L1'} />
        </div>
        <button type="button" onClick={() => openModal('add')} className={BTN_ADD}>
          <PlusIcon className="h-5 w-5" />
          Ajouter cahier de texte
        </button>
      </div>

      <FilterBanner active={filtersActive} count={filtered.length} search={filterMatiere} filters={[filterDate && `Date ${filterDate}`].filter(Boolean)} />

      <div className={`${filtered.length === 0 ? 'overflow-hidden' : 'overflow-x-auto'} rounded-lg bg-white shadow dark:bg-slate-900`}>
        <table className="min-w-full">
          <thead className={THEAD}>
            <tr>
              {['Heures', 'Matière', 'Contenu', 'Signature', 'Date', 'Nom Complet Enseignant', 'Actions'].map((h) => (
                <th key={h} className={TH}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200 dark:divide-slate-700">
            {currentItems.map((c) => (
              <tr key={c.id} className="transition-colors hover:bg-theme-50 dark:hover:bg-theme-500/10">
                <td className="whitespace-nowrap px-6 py-4">{c.heures}</td>
                <td className="whitespace-nowrap px-6 py-4">{c.matiere}</td>
                <td className="px-6 py-4">{c.contenu}</td>
                <td className="px-6 py-4">{c.signature}</td>
                <td className="px-6 py-4">{new Date(c.date).toLocaleDateString()}</td>
                <td className="px-6 py-4">{c.enseignant?.nomComplet}</td>
                <td className="whitespace-nowrap px-6 py-4">
                  <ActionGroup onView={() => openModal('view', c)} onEdit={() => openModal('edit', c)} onDelete={() => setDeleteItem(c)} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {filtered.length === 0 && (
          <EmptyState entity="entrée(s) du cahier de texte" filtered={filtersActive} onReset={resetFilters} />
        )}
      </div>

      <Pager page={currentPage} totalPages={totalPages} onChange={setCurrentPage} />

      <CahierTexteModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} onSubmit={handleSubmit} mode={modalMode} cahierTexte={selected} enseignants={enseignants} />
      <DeleteModal isOpen={deleteItem !== null} onClose={() => setDeleteItem(null)} onConfirm={handleConfirmDelete} entity="la séance" name={deleteItem ? `${deleteItem.matiere} du ${new Date(deleteItem.date).toLocaleDateString()}` : ''} />
    </motion.div>
  );
};

export default CahierTexteList;
