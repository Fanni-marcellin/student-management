// src/components/enseignants/EnseignantsList.jsx
import { useCallback, useEffect, useMemo, useState } from 'react';
import { PlusIcon, MagnifyingGlassIcon as SearchIcon, MapPinIcon, AcademicCapIcon } from '@heroicons/react/24/outline';
import { toast } from 'react-toastify';
import { motion } from 'framer-motion';
import EnseignantModal from './EnseignantModal';
import DeleteModal from '../common/DeleteModal';
import Avatar from '../common/Avatar';
import PageLoader from '../common/PageLoader';
import ResetButton from '../common/ResetButton';
import Pager from '../common/Pager';
import FilterBanner from '../common/FilterBanner';
import EmptyState from '../common/EmptyState';
import { ActionGroup } from '../common/ActionButtons';
import { BTN_ADD, FIELD, THEAD, TH } from '../common/buttons';
import { getEnseignants, deleteEnseignant } from '../../services/api';

const ITEMS_PER_PAGE = 6;

const EnseignantsList = () => {
  const [enseignants, setEnseignants] = useState([]);
  const [initialLoaded, setInitialLoaded] = useState(false);
  const [error, setError] = useState(null);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState('add');
  const [selectedEnseignant, setSelectedEnseignant] = useState(null);

  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const [searchTerm, setSearchTerm] = useState('');
  const [filterAdresse, setFilterAdresse] = useState('');
  const [currentPage, setCurrentPage] = useState(1);

  // Chargement unique à l'ouverture de la page
  const loadEnseignants = useCallback(async () => {
    try {
      const response = await getEnseignants();
      setEnseignants(response.data);
      setError(null);
    } catch {
      setError('Erreur lors du chargement des enseignants');
      toast.error('Erreur lors du chargement des enseignants');
    } finally {
      setInitialLoaded(true);
    }
  }, []);

  useEffect(() => {
    loadEnseignants();
  }, [loadEnseignants]);

  // Filtrage instantané (sans indicateur de chargement)
  const filtered = useMemo(() => {
    const term = searchTerm.trim().toLowerCase();
    const adr = filterAdresse.trim().toLowerCase();
    return enseignants
      .filter((e) => {
        const searchMatch = !term || Object.values(e).join(' ').toLowerCase().includes(term);
        const adresseMatch = !adr || (e.adresse || '').toLowerCase().includes(adr);
        return searchMatch && adresseMatch;
      })
      // Ordre croissant « naturel » du numéro enseignant
      .sort((a, b) => String(a.numeroEns || '').localeCompare(String(b.numeroEns || ''), 'fr', { numeric: true, sensitivity: 'base' }));
  }, [enseignants, searchTerm, filterAdresse]);

  const totalPages = Math.ceil(filtered.length / ITEMS_PER_PAGE);
  const currentItems = filtered.slice((currentPage - 1) * ITEMS_PER_PAGE, currentPage * ITEMS_PER_PAGE);

  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm, filterAdresse]);
  useEffect(() => {
    if (totalPages > 0 && currentPage > totalPages) setCurrentPage(totalPages);
  }, [totalPages, currentPage]);

  const hasFilters = searchTerm.trim() !== '' || filterAdresse.trim() !== '';
  const resetFilters = () => {
    setSearchTerm('');
    setFilterAdresse('');
    setCurrentPage(1);
  };

  const openModal = (mode, enseignant = null) => {
    setModalMode(mode);
    setSelectedEnseignant(enseignant);
    setIsModalOpen(true);
  };

  // Appelée par DeleteModal à l'intérieur de useOperation().run('delete', …) : l'animation est gérée par la modale.
  const handleConfirmDelete = async () => {
    const id = deleteTarget?.id;
    await deleteEnseignant(id);
    setEnseignants((prev) => prev.filter((e) => e.id !== id));
  };

  // Appelée par EnseignantModal après create/update (déjà enveloppé dans run) : mise à jour locale sans rechargement.
  const handleEnseignantSubmit = (data) => {
    setIsModalOpen(false);
    if (modalMode === 'add') {
      setEnseignants((prev) => [...prev, data]);
    } else {
      setEnseignants((prev) => prev.map((e) => (e.id === data.id ? data : e)));
    }
  };

  if (!initialLoaded) return <PageLoader />;

  if (error && enseignants.length === 0) {
    return (
      <div className="flex h-[50vh] items-center justify-center">
        <div className="text-xl text-red-600">{error}</div>
      </div>
    );
  }

  const activeFilters = filterAdresse.trim() ? [`Adresse : ${filterAdresse.trim()}`] : [];

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="p-2">
      <h1 className="mb-4 text-2xl font-bold">Liste des enseignants</h1>

      <div className="mb-4 flex flex-wrap items-center gap-3">
        <div className="relative w-full sm:w-72">
          <SearchIcon className="pointer-events-none absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Rechercher un enseignant..."
            aria-label="Rechercher un enseignant"
            className={`${FIELD} w-full pl-10 pr-3`}
          />
        </div>

        <div className="relative w-full sm:w-60">
          <MapPinIcon className="pointer-events-none absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            value={filterAdresse}
            onChange={(e) => setFilterAdresse(e.target.value)}
            placeholder="Filtrer par adresse"
            aria-label="Filtrer par adresse"
            className={`${FIELD} w-full pl-10 pr-3`}
          />
        </div>

        <div className="flex flex-wrap items-center gap-3 lg:ml-auto">
          <ResetButton onClick={resetFilters} disabled={!hasFilters} />
          <button type="button" onClick={() => openModal('add')} className={BTN_ADD}>
            <PlusIcon className="h-5 w-5" />
            Ajouter un enseignant
          </button>
        </div>
      </div>

      <FilterBanner active={hasFilters} count={filtered.length} search={searchTerm.trim()} filters={activeFilters} />

      <div className={`w-full ${filtered.length === 0 ? 'overflow-hidden' : 'overflow-x-auto'} rounded-lg bg-white shadow dark:bg-slate-900`}>
        <table className="w-full">
          <thead className={THEAD}>
            <tr>
              <th className={TH}>Numéro d'enseignant</th>
              <th className={TH}>Nom complet</th>
              <th className={TH}>Adresse</th>
              <th className={TH}>Téléphone</th>
              <th className={TH}>Email</th>
              <th className={TH}>Actions</th>
            </tr>
          </thead>
          {currentItems.length > 0 && (
            <tbody className="divide-y divide-gray-200 dark:divide-slate-700">
              {currentItems.map((enseignant) => (
                <tr key={enseignant.id} className="transition-colors hover:bg-theme-50 dark:hover:bg-slate-800">
                  <td className="whitespace-nowrap px-4 py-4">
                    {/* Espace photo ↔ numéro : modifier « gap-2 » (gap-1 = plus serré, gap-3 = plus large). */}
                    <div className="flex items-center gap-2">
                      <Avatar src={enseignant.photo} name={enseignant.nomComplet} className="h-10 w-10" />
                      <span>{enseignant.numeroEns}</span>
                    </div>
                  </td>
                  <td className="whitespace-nowrap px-4 py-4">{enseignant.nomComplet}</td>
                  <td className="px-4 py-4">{enseignant.adresse}</td>
                  <td className="px-4 py-4">{enseignant.telephone}</td>
                  <td className="px-4 py-4">{enseignant.email}</td>
                  <td className="whitespace-nowrap px-4 py-4">
                    <ActionGroup
                      onView={() => openModal('view', enseignant)}
                      onEdit={() => openModal('edit', enseignant)}
                      onDelete={() => {
                        setDeleteTarget(enseignant);
                        setIsDeleteModalOpen(true);
                      }}
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          )}
        </table>
        {currentItems.length === 0 && (
          <EmptyState
            entity="enseignant(s)"
            filtered={hasFilters}
            icon={AcademicCapIcon}
            title={hasFilters ? 'Aucun enseignant trouvé' : 'Aucun enseignant enregistré'}
            description={hasFilters ? undefined : 'Cliquez sur « Ajouter un enseignant » pour en enregistrer un.'}
            onReset={resetFilters}
          />
        )}
      </div>

      <Pager page={currentPage} totalPages={totalPages} onChange={setCurrentPage} />

      <EnseignantModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} mode={modalMode} enseignant={selectedEnseignant} onSubmit={handleEnseignantSubmit} />
      <DeleteModal isOpen={isDeleteModalOpen} onClose={() => setIsDeleteModalOpen(false)} onConfirm={handleConfirmDelete} entity="l'enseignant" name={deleteTarget?.nomComplet} />
    </motion.div>
  );
};

export default EnseignantsList;
