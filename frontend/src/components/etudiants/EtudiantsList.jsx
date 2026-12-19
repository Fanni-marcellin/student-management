// src/components/etudiants/EtudiantsList.jsx
import { useCallback, useEffect, useMemo, useState } from 'react';
import { AcademicCapIcon, PlusIcon, MagnifyingGlassIcon as SearchIcon } from '@heroicons/react/24/outline';
import { toast } from 'react-toastify';
import { motion } from 'framer-motion';
import StudentModal from './StudentModal';
import DeleteModal from '../common/DeleteModal';
import Avatar from '../common/Avatar';
import PageLoader from '../common/PageLoader';
import ResetButton from '../common/ResetButton';
import LevelTabs from '../common/LevelTabs';
import Pager from '../common/Pager';
import FilterBanner from '../common/FilterBanner';
import EmptyState from '../common/EmptyState';
import { ActionGroup } from '../common/ActionButtons';
import { BTN_ADD, FIELD, THEAD, TH } from '../common/buttons';
import { getEtudiants, deleteEtudiant } from '../../services/api';

const ITEMS_PER_PAGE = 6;
const DEFAULT_LEVEL = 'L1';

const EtudiantsList = () => {
  const [students, setStudents] = useState([]);
  const [initialLoaded, setInitialLoaded] = useState(false);
  const [error, setError] = useState(null);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState('add');
  const [selectedStudent, setSelectedStudent] = useState(null);

  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const [selectedLevel, setSelectedLevel] = useState(DEFAULT_LEVEL);
  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);

  // Chargement unique à l'ouverture de la page
  const loadStudents = useCallback(async () => {
    try {
      const response = await getEtudiants();
      setStudents(response.data);
      setError(null);
    } catch {
      setError('Erreur lors du chargement des étudiants');
      toast.error('Erreur lors du chargement des étudiants');
    } finally {
      setInitialLoaded(true);
    }
  }, []);

  useEffect(() => {
    loadStudents();
  }, [loadStudents]);

  // Filtrage instantané (sans indicateur de chargement)
  const filtered = useMemo(() => {
    const term = searchTerm.trim().toLowerCase();
    return students
      .filter((s) => s.niveau === selectedLevel && (term === '' || (s.nomComplet || '').toLowerCase().includes(term)))
      // Ordre croissant « naturel » du numéro d'inscription : 10H-Tol avant 12H-Tol, quelle que soit la date d'ajout
      .sort((a, b) => String(a.numeroInscription || '').localeCompare(String(b.numeroInscription || ''), 'fr', { numeric: true, sensitivity: 'base' }));
  }, [students, selectedLevel, searchTerm]);

  const totalPages = Math.ceil(filtered.length / ITEMS_PER_PAGE);
  const currentItems = filtered.slice((currentPage - 1) * ITEMS_PER_PAGE, currentPage * ITEMS_PER_PAGE);

  // Retour à la page 1 quand le filtre change ou quand la page n'existe plus
  useEffect(() => {
    setCurrentPage(1);
  }, [selectedLevel, searchTerm]);
  useEffect(() => {
    if (totalPages > 0 && currentPage > totalPages) setCurrentPage(totalPages);
  }, [totalPages, currentPage]);

  // Le niveau n'est PAS un filtre : seule la recherche compte pour la bannière / l'état vide « filtré ».
  const hasFilters = searchTerm.trim() !== '';
  // « Réinitialiser » reste actif dès que le niveau n'est plus L1 ou qu'une recherche est posée.
  const resetActive = hasFilters || selectedLevel !== DEFAULT_LEVEL;
  const resetFilters = () => {
    setSearchTerm('');
    setSelectedLevel(DEFAULT_LEVEL);
    setCurrentPage(1);
  };

  const openModal = (mode, student = null) => {
    setModalMode(mode);
    setSelectedStudent(student);
    setIsModalOpen(true);
  };

  // Appelée par DeleteModal à l'intérieur de useOperation().run('delete', …) : l'animation est gérée par la modale.
  const handleConfirmDelete = async () => {
    const id = deleteTarget?.id;
    await deleteEtudiant(id);
    setStudents((prev) => prev.filter((s) => s.id !== id));
  };

  // Appelée par StudentModal après create/update (déjà enveloppé dans run) : mise à jour locale sans rechargement.
  const handleStudentSubmit = (studentData) => {
    setIsModalOpen(false);
    if (modalMode === 'add') {
      setStudents((prev) => [...prev, studentData]);
    } else {
      setStudents((prev) => prev.map((s) => (s.id === studentData.id ? studentData : s)));
    }
  };

  if (!initialLoaded) return <PageLoader />;

  if (error && students.length === 0) {
    return (
      <div className="flex h-[50vh] items-center justify-center">
        <div className="text-xl text-red-600">{error}</div>
      </div>
    );
  }

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="p-2">
      <h1 className="mb-4 text-2xl font-bold">Liste des étudiants</h1>

      <div className="mb-4 flex flex-wrap items-center gap-3">
        <LevelTabs value={selectedLevel} onChange={setSelectedLevel} />

        <div className="relative w-full sm:w-72">
          <SearchIcon className="pointer-events-none absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Rechercher un étudiant..."
            aria-label="Rechercher un étudiant"
            className={`${FIELD} w-full pl-10 pr-3`}
          />
        </div>

        <div className="flex flex-wrap items-center gap-3 lg:ml-auto">
          <ResetButton onClick={resetFilters} disabled={!resetActive} />
          <button type="button" onClick={() => openModal('add')} className={BTN_ADD}>
            <PlusIcon className="h-5 w-5" />
            Ajouter un étudiant
          </button>
        </div>
      </div>

      <FilterBanner active={hasFilters} count={filtered.length} search={searchTerm.trim()} />

      <div className={`mt-5 w-full ${filtered.length === 0 ? 'overflow-hidden' : 'overflow-x-auto'} rounded-lg bg-white shadow dark:bg-slate-900`}>
        <table className="w-full">
          <thead className={THEAD}>
            <tr>
              <th className={TH}>Numéro d'inscription</th>
              <th className={TH}>Nom complet</th>
              <th className={TH}>CIN</th>
              <th className={TH}>Téléphone</th>
              <th className={TH}>Email</th>
              <th className={TH}>Actions</th>
            </tr>
          </thead>
          {currentItems.length > 0 && (
            <tbody className="divide-y divide-gray-200 dark:divide-slate-700">
              {currentItems.map((student) => (
                <tr key={student.id} className="transition-colors hover:bg-theme-50 dark:hover:bg-slate-800">
                  <td className="whitespace-nowrap px-4 py-4">
                    {/* Espace photo ↔ numéro : modifier « gap-2 » (gap-1 = plus serré, gap-3 = plus large). */}
                    <div className="flex items-center gap-2">
                      <Avatar src={student.photo} name={student.nomComplet} className="h-10 w-10" />
                      <span>{student.numeroInscription}</span>
                    </div>
                  </td>
                  <td className="whitespace-nowrap px-4 py-4">{student.nomComplet}</td>
                  <td className="px-4 py-4">{student.cin}</td>
                  <td className="px-4 py-4">{student.telephone}</td>
                  <td className="px-4 py-4">{student.email}</td>
                  <td className="whitespace-nowrap px-4 py-4">
                    <ActionGroup
                      onView={() => openModal('view', student)}
                      onEdit={() => openModal('edit', student)}
                      onDelete={() => {
                        setDeleteTarget(student);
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
            entity="étudiant(s)"
            icon={AcademicCapIcon}
            filtered={hasFilters}
            title={hasFilters ? 'Aucun étudiant trouvé' : `Aucun étudiant en ${selectedLevel}`}
            description={hasFilters ? undefined : 'Cliquez sur « Ajouter un étudiant » pour en inscrire un.'}
            onReset={resetFilters}
          />
        )}
      </div>

      <Pager page={currentPage} totalPages={totalPages} onChange={setCurrentPage} />

      <StudentModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} mode={modalMode} student={selectedStudent} onSubmit={handleStudentSubmit} />
      <DeleteModal isOpen={isDeleteModalOpen} onClose={() => setIsDeleteModalOpen(false)} onConfirm={handleConfirmDelete} entity="l'étudiant" name={deleteTarget?.nomComplet} />
    </motion.div>
  );
};

export default EtudiantsList;
