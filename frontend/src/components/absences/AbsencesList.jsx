//src/components/absences/AbsencesList.jsx
import { useState, useEffect, useMemo, useCallback } from 'react';
import { ArrowRightIcon, ArrowDownTrayIcon, CalendarDaysIcon, ClipboardDocumentCheckIcon, UserGroupIcon } from '@heroicons/react/24/outline';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { toast } from 'react-toastify';
import AbsenceModal from './AbsenceModal';
import { getAbsencesByNiveau } from '../../services/api';
import { exportTablePdf } from '../../utils/pdfExport';
import Avatar from '../common/Avatar';
import { ActionGroup } from '../common/ActionButtons';
import { BTN_ADD, FIELD, THEAD, TH } from '../common/buttons';
import ResetButton from '../common/ResetButton';
import LevelTabs from '../common/LevelTabs';
import Pager from '../common/Pager';
import FilterBanner from '../common/FilterBanner';
import EmptyState from '../common/EmptyState';
import PageLoader from '../common/PageLoader';

const ITEMS_PER_PAGE = 6;
const toDay = (d) => (d ? new Date(d).toISOString().split('T')[0] : '');

const AbsencesList = () => {
  const [absences, setAbsences] = useState([]);
  const [firstLoad, setFirstLoad] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedAbsence, setSelectedAbsence] = useState(null);
  const [isPDFLoading, setIsPDFLoading] = useState(false);

  const [selectedLevel, setSelectedLevel] = useState('L1');
  const [filterDate, setFilterDate] = useState('');
  const [filterMatiere, setFilterMatiere] = useState('');
  const [currentPage, setCurrentPage] = useState(1);

  const loadAbsences = useCallback(async () => {
    try {
      const response = await getAbsencesByNiveau(selectedLevel);
      setAbsences(response.data || []);
    } catch {
      toast.error('Erreur lors du chargement des absences');
      setAbsences([]);
    } finally {
      setFirstLoad(false);
    }
  }, [selectedLevel]);

  useEffect(() => {
    loadAbsences();
  }, [loadAbsences]);

  const filtered = useMemo(
    () =>
      absences.filter((a) => {
        const dateMatch = !filterDate || toDay(a.date) === filterDate;
        const matiereMatch = !filterMatiere || a.matiere?.toLowerCase().includes(filterMatiere.toLowerCase());
        return dateMatch && matiereMatch;
      }),
    [absences, filterDate, filterMatiere]
  );

  const hasFilters = Boolean(filterDate || filterMatiere || selectedLevel !== 'L1');
  const hasSearch = Boolean(filterDate || filterMatiere);
  const totalPages = Math.ceil(filtered.length / ITEMS_PER_PAGE);
  const currentItems = filtered.slice((currentPage - 1) * ITEMS_PER_PAGE, currentPage * ITEMS_PER_PAGE);

  const resetFilters = () => {
    setSelectedLevel('L1');
    setFilterDate('');
    setFilterMatiere('');
    setCurrentPage(1);
  };


  const handleExportPDF = async () => {
    if (filtered.length === 0) {
      toast.warning("Aucune donnée d'absence disponible pour l'exportation");
      return;
    }
    setIsPDFLoading(true);
    try {
      await exportTablePdf({
        title: 'Listes des Absences',
        niveau: selectedLevel,
        columns: ['N° Inscription', 'Nom Complet', 'Date', 'Matière'],
        rows: filtered.map((x) => [
          x.etudiant?.numeroInscription || 'N/A',
          x.etudiant?.nomComplet || 'N/A',
          x.date ? new Date(x.date).toLocaleDateString() : 'N/A',
          x.matiere || 'N/A',
        ]),
        filename: `listes-absences-${selectedLevel}-${toDay(new Date())}.pdf`,
      });
      toast.success('PDF exporté avec succès');
    } catch {
      toast.error("Une erreur est survenue lors de l'exportation PDF");
    } finally {
      setIsPDFLoading(false);
    }
  };

  if (firstLoad) return <PageLoader />;

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="p-2">
      <h1 className="mb-4 text-2xl font-bold">Listes des absences</h1>

      <div className="mb-4 flex flex-wrap items-center gap-3">
        <LevelTabs
          value={selectedLevel}
          onChange={(l) => {
            setSelectedLevel(l);
            setCurrentPage(1);
          }}
        />
        <input
          type="date"
          value={filterDate}
          onChange={(e) => {
            setFilterDate(e.target.value);
            setCurrentPage(1);
          }}
          className={`${FIELD} w-full sm:w-auto`}
          aria-label="Filtrer par date"
        />
        <input
          type="text"
          value={filterMatiere}
          onChange={(e) => {
            setFilterMatiere(e.target.value);
            setCurrentPage(1);
          }}
          placeholder="Filtrer par matière"
          className={`${FIELD} w-full sm:w-64`}
        />
        <ResetButton onClick={resetFilters} disabled={!hasFilters} />
        <button type="button" onClick={handleExportPDF} disabled={isPDFLoading} className={`${BTN_ADD} sm:ml-auto`}>
          <ArrowDownTrayIcon className="h-5 w-5" />
          {isPDFLoading ? 'Génération…' : 'Exporter en PDF'}
        </button>
      </div>

      <FilterBanner
        active={hasSearch}
        count={filtered.length}
        search={filterMatiere}
        filters={[filterDate && `Date ${filterDate}`].filter(Boolean)}
      />

      <div className={filtered.length === 0 ? 'overflow-hidden' : 'overflow-x-auto'}>
        <table className="min-w-full rounded-lg bg-white shadow-md dark:bg-slate-900">
          <thead className={THEAD}>
            <tr>
              {['Photo', 'Numéro Inscription', 'Nom Complet', 'Date', 'Matière', 'Actions'].map((h) => (
                <th key={h} className={TH}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200 bg-white dark:divide-slate-700 dark:bg-slate-900">
            {currentItems.map((absence) => (
              <tr key={absence.id} className="transition-colors hover:bg-theme-50 dark:hover:bg-slate-800/60">
                <td className="px-6 py-4">
                  <Avatar src={absence.etudiant?.photo} name={absence.etudiant?.nomComplet} className="h-12 w-12" />
                </td>
                <td className="px-6 py-4">{absence.etudiant?.numeroInscription}</td>
                <td className="px-6 py-4">{absence.etudiant?.nomComplet}</td>
                <td className="px-6 py-4">{absence.date ? new Date(absence.date).toLocaleDateString() : 'Non renseigné'}</td>
                <td className="px-6 py-4">{absence.matiere || 'Non renseigné'}</td>
                <td className="whitespace-nowrap px-6 py-4">
                  <ActionGroup
                    onView={() => {
                      setSelectedAbsence(absence);
                      setIsModalOpen(true);
                    }}
                  />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {filtered.length === 0 &&
          (absences.length === 0 && !hasSearch ? (
            <EmptyState
              entity="absence(s)"
              title={`Aucune absence enregistrée en ${selectedLevel}`}
              description="Aucune absence n'a été enregistrée à ce niveau pour le moment."
              icon={ClipboardDocumentCheckIcon}
              tips={[
                { icon: ClipboardDocumentCheckIcon, title: 'Passez par les présences', text: 'Une absence est créée lorsqu’une présence est marquée « Absent ».' },
                { icon: CalendarDaysIcon, title: 'Changez de niveau', text: 'Les absences sont classées par niveau, de la L1 au M2.' },
                { icon: UserGroupIcon, title: 'Suivez vos étudiants', text: 'Consultez le détail de chaque absence avec le bouton « Voir ».' },
              ]}
            />
          ) : (
            <EmptyState
              filtered
              entity="absence(s)"
              title="Aucune absence trouvée"
              description={<>Aucune absence ne correspond à votre <b className="text-theme-600">recherche</b> ou à vos <b className="text-fuchsia-500">filtres</b>.</>}
              onReset={resetFilters}
            />
          ))}
        {absences.length === 0 && !hasSearch && (
          <div className="pb-8 text-center">
            <Link to="/presences" className={BTN_ADD}>
              Aller à la section présences <ArrowRightIcon className="h-5 w-5" />
            </Link>
          </div>
        )}
      </div>

      <Pager page={currentPage} totalPages={totalPages} onChange={setCurrentPage} />

      <AbsenceModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} absence={selectedAbsence} />
    </motion.div>
  );
};
export default AbsencesList;
