// src/components/presences/PresencesList.jsx
import SelectMenu from '../common/SelectMenu';
import { useState, useEffect, useMemo, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { ArrowDownTrayIcon, ArrowRightIcon, CalendarDaysIcon, ClipboardDocumentCheckIcon, UserGroupIcon } from '@heroicons/react/24/outline';
import { motion } from 'framer-motion';
import { toast } from 'react-toastify';
import PresenceModal from './PresenceModal';
import { getPresencesByNiveau, updatePresence, updateHeureEntree, getHeureEntree } from '../../services/api';
import { exportTablePdf } from '../../utils/pdfExport';
import { useOperation } from '../common/OperationProvider';
import Avatar from '../common/Avatar';
import { ActionGroup } from '../common/ActionButtons';
import { BTN_ADD, FIELD, THEAD, TH } from '../common/buttons';
import ResetButton from '../common/ResetButton';
import LevelTabs, { LEVELS } from '../common/LevelTabs';
import Pager from '../common/Pager';
import FilterBanner from '../common/FilterBanner';
import EmptyState from '../common/EmptyState';
import PageLoader from '../common/PageLoader';

const ITEMS_PER_PAGE = 4;
const STATUSES = ['TOUS', 'PRESENT', 'ABSENT', 'RETARD'];
const toDay = (d) => (d ? new Date(d).toISOString().split('T')[0] : '');

const PresencesList = () => {
  const [presences, setPresences] = useState([]);
  const [firstLoad, setFirstLoad] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedPresence, setSelectedPresence] = useState(null);
  const [modalMode, setModalMode] = useState('edit');
  const { run } = useOperation();
  const [isPDFLoading, setIsPDFLoading] = useState(false);

  const [selectedLevel, setSelectedLevel] = useState('L1');
  const [filterDate, setFilterDate] = useState('');
  const [filterMatiere, setFilterMatiere] = useState('');
  const [filterStatus, setFilterStatus] = useState('TOUS');
  const [currentPage, setCurrentPage] = useState(1);
  const [heureEntree, setHeureEntree] = useState({ L1: '00:00', L2: '00:00', L3: '00:00', M1: '00:00', M2: '00:00' });

  const loadPresences = useCallback(async () => {
    try {
      const response = await getPresencesByNiveau(selectedLevel);
      setPresences(response.data || []);
    } catch {
      toast.error('Erreur lors du chargement des présences');
      setPresences([]);
    } finally {
      setFirstLoad(false);
    }
  }, [selectedLevel]);

  useEffect(() => {
    loadPresences();
  }, [loadPresences]);

  // Heures d'entrée : chargées une seule fois
  useEffect(() => {
    getHeureEntree()
      .then((response) => {
        if (Array.isArray(response.data)) {
          setHeureEntree((prev) => ({ ...prev, ...Object.fromEntries(response.data.map((i) => [i.niveau, i.heure])) }));
        }
      })
      .catch(() => toast.error("Erreur lors du chargement des heures d'entrée"));
  }, []);

  const handleHeureEntreeChange = async (level, heure) => {
    try {
      await updateHeureEntree({ niveau: level, heure });
      setHeureEntree((prev) => ({ ...prev, [level]: heure }));
      toast.success("Heure d'entrée mise à jour avec succès");
    } catch {
      toast.error("Erreur lors de la mise à jour de l'heure d'entrée");
    }
  };

  const filtered = useMemo(
    () =>
      presences.filter((p) => {
        const statusMatch = filterStatus === 'TOUS' || p.statut === filterStatus;
        const dateMatch = !filterDate || toDay(p.date) === filterDate;
        const matiereMatch = !filterMatiere || p.matiere?.toLowerCase().includes(filterMatiere.toLowerCase());
        return statusMatch && dateMatch && matiereMatch;
      }),
    [presences, filterDate, filterMatiere, filterStatus]
  );

  const hasSearch = Boolean(filterDate || filterMatiere || filterStatus !== 'TOUS');
  const hasFilters = hasSearch || selectedLevel !== 'L1'; // le niveau n'est pas un filtre (cf. hasSearch)
  const totalPages = Math.ceil(filtered.length / ITEMS_PER_PAGE);
  const currentItems = filtered.slice((currentPage - 1) * ITEMS_PER_PAGE, currentPage * ITEMS_PER_PAGE);

  const resetFilters = () => {
    setSelectedLevel('L1');
    setFilterDate('');
    setFilterMatiere('');
    setFilterStatus('TOUS');
    setCurrentPage(1);
  };

  const openModal = (presence, mode) => {
    setModalMode(mode);
    setSelectedPresence(presence);
    setIsModalOpen(true);
  };

  const handleSave = (id, data) =>
    run('update', async () => {
      await updatePresence(id, data);
      setPresences((prev) => prev.map((p) => (p.id === id ? { ...p, ...data } : p)));
    });


  const handleExportPDF = async () => {
    if (filtered.length === 0) {
      toast.warning("Aucune donnée de présence disponible pour l'exportation");
      return;
    }
    setIsPDFLoading(true);
    try {
      await exportTablePdf({
        title: 'Listes de Présences',
        niveau: selectedLevel,
        columns: ['N° Inscription', 'Nom Complet', 'Date', 'Matière', 'Statut'],
        rows: filtered.map((p) => [
          p.etudiant?.numeroInscription || 'N/A',
          p.etudiant?.nomComplet || 'N/A',
          p.date ? new Date(p.date).toLocaleDateString() : 'N/A',
          p.matiere || 'N/A',
          p.statut || 'N/A',
        ]),
        filename: `listes-presences-${selectedLevel}-${toDay(new Date())}.pdf`,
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
      <h1 className="mb-4 text-2xl font-bold">Listes des présences</h1>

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
          className={`${FIELD} w-full sm:w-56`}
        />
        <SelectMenu
          className="w-full sm:w-56"
          ariaLabel="Filtrer par statut"
          value={filterStatus}
          onChange={(e) => {
            setFilterStatus(e.target.value);
            setCurrentPage(1);
          }}
          options={STATUSES.map((st) => ({ value: st, label: { TOUS: 'Tous les statuts', PRESENT: 'Présent', ABSENT: 'Absent', RETARD: 'Retard' }[st] }))}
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
        filters={[filterStatus !== 'TOUS' && `Statut ${filterStatus}`, filterDate && `Date ${filterDate}`].filter(Boolean)}
      />

      <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
        {LEVELS.map((level) => (
          <div key={level} className="rounded-lg bg-white p-4 shadow dark:bg-slate-900">
            <div className="mb-2 font-bold text-red-600">Heure d'entrée en {level}</div>
            <input
              type="time"
              value={heureEntree[level]}
              onChange={(e) => handleHeureEntreeChange(level, e.target.value)}
              className={`${FIELD} w-full`}
            />
          </div>
        ))}
      </div>

      <div className={filtered.length === 0 ? 'overflow-hidden' : 'overflow-x-auto'}>
        <table className="min-w-full rounded-lg bg-white shadow-md dark:bg-slate-900">
          <thead className={THEAD}>
            <tr>
              {['Photo', 'Numéro Inscription', 'Nom Complet', 'Date', 'Matière', 'Statut', 'Actions'].map((h) => (
                <th key={h} className={TH}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200 bg-white dark:divide-slate-700 dark:bg-slate-900">
            {currentItems.map((presence) => (
              <tr key={presence.id} className="transition-colors hover:bg-theme-50 dark:hover:bg-slate-800/60">
                <td className="px-6 py-4">
                  <Avatar src={presence.etudiant?.photo} name={presence.etudiant?.nomComplet} className="h-12 w-12" />
                </td>
                <td className="px-6 py-4">{presence.etudiant?.numeroInscription}</td>
                <td className="px-6 py-4">{presence.etudiant?.nomComplet}</td>
                <td className="px-6 py-4">{presence.date ? new Date(presence.date).toLocaleDateString() : 'Non renseigné'}</td>
                <td className="px-6 py-4">{presence.matiere || 'Non renseigné'}</td>
                <td className="px-6 py-4">
                  <span
                    className={`rounded-full px-2 py-1 ${
                      presence.statut === 'PRESENT' ? 'bg-green-100 text-green-800 dark:bg-green-500/20 dark:text-green-300'
                        : presence.statut === 'ABSENT' ? 'bg-red-100 text-red-800 dark:bg-red-500/20 dark:text-red-300'
                        : presence.statut === 'RETARD' ? 'bg-yellow-100 text-yellow-800 dark:bg-yellow-500/20 dark:text-yellow-300'
                        : 'bg-gray-100 text-gray-800 dark:bg-slate-700 dark:text-gray-200'
                    }`}
                  >
                    {presence.statut || 'Non renseigné'}
                  </span>
                </td>
                <td className="whitespace-nowrap px-6 py-4">
                  <ActionGroup onView={() => openModal(presence, 'view')} onEdit={() => openModal(presence, 'edit')} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {filtered.length === 0 &&
          (presences.length === 0 && !hasSearch ? (
            <EmptyState
              entity="présence(s)"
              title={`Aucune présence enregistrée en ${selectedLevel}`}
              description="Les présences apparaîtront ici dès que des étudiants seront inscrits à ce niveau."
              icon={ClipboardDocumentCheckIcon}
              tips={[
                { icon: UserGroupIcon, title: 'Inscrivez des étudiants', text: 'Les présences sont liées aux étudiants de la section Étudiants.' },
                { icon: CalendarDaysIcon, title: 'Changez de niveau', text: 'Les présences sont classées par niveau, de la L1 au M2.' },
                { icon: ClipboardDocumentCheckIcon, title: 'Suivez les statuts', text: 'Présent, absent ou en retard : filtrez par statut et par date.' },
              ]}
            />
          ) : (
            <EmptyState
              filtered
              entity="présence(s)"
              title="Aucune présence trouvée"
              description={<>Aucune présence ne correspond à votre <b className="text-theme-600">recherche</b> ou à vos <b className="text-fuchsia-500">filtres</b>.</>}
              onReset={resetFilters}
            />
          ))}
        {presences.length === 0 && !hasSearch && (
          <div className="pb-8 text-center">
            <Link to="/etudiants" className={BTN_ADD}>
              Aller à la section étudiants <ArrowRightIcon className="h-5 w-5" />
            </Link>
          </div>
        )}
      </div>

      <Pager page={currentPage} totalPages={totalPages} onChange={setCurrentPage} />

      <PresenceModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} onSubmit={handleSave} mode={modalMode} presence={selectedPresence} />
    </motion.div>
  );
};
export default PresencesList;
