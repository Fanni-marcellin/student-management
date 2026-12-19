// src/components/retards/RetardsList.jsx
import { useState, useEffect, useMemo, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRightIcon, ArrowDownTrayIcon, CalendarDaysIcon, ClockIcon, ClipboardDocumentCheckIcon } from '@heroicons/react/24/outline';
import { Document, Page, Text, View, StyleSheet, PDFDownloadLink } from '@react-pdf/renderer';
import { motion } from 'framer-motion';
import { toast } from 'react-toastify';
import RetardModal from './RetardModal';
import { getRetardsByNiveau, updateRetard } from '../../services/api';
import { useOperation } from '../common/OperationProvider';
import Avatar from '../common/Avatar';
import { ActionGroup } from '../common/ActionButtons';
import { BTN_ADD, FIELD, THEAD, TH } from '../common/buttons';
import ResetButton from '../common/ResetButton';
import LevelTabs from '../common/LevelTabs';
import Pager from '../common/Pager';
import FilterBanner from '../common/FilterBanner';
import EmptyState from '../common/EmptyState';
import PageLoader from '../common/PageLoader';

// Styles PDF
const styles = StyleSheet.create({
  page: { padding: 30 },
  title: { fontSize: 24, marginBottom: 20 },
  table: {
    display: 'flex',
    width: 'auto',
    borderStyle: 'solid',
    borderWidth: 1,
    borderRightWidth: 0,
    borderBottomWidth: 0,
  },
  tableRow: { flexDirection: 'row' },
  tableCell: {
    width: '25%',
    borderStyle: 'solid',
    borderWidth: 1,
    borderLeftWidth: 0,
    borderTopWidth: 0,
    padding: 5,
  },
});

// Composant PDF
const RetardsPDF = ({ retards }) => (
  <Document>
    <Page size="A4" style={styles.page}>
      <Text style={styles.title}>Liste des retards</Text>
      <View style={styles.table}>
        <View style={styles.tableRow}>
          <Text style={styles.tableCell}>Date</Text>
          <Text style={styles.tableCell}>Étudiant</Text>
          <Text style={styles.tableCell}>Matière</Text>
          <Text style={styles.tableCell}>Heure d'arrivée</Text>
          <Text style={styles.tableCell}>Motif</Text>
        </View>
        {retards.map((retard, index) => (
          <View style={styles.tableRow} key={index}>
            <Text style={styles.tableCell}>{new Date(retard.date).toLocaleDateString()}</Text>
            <Text style={styles.tableCell}>{retard.etudiant?.nomComplet}</Text>
            <Text style={styles.tableCell}>{retard.matiere}</Text>
            <Text style={styles.tableCell}>{new Date(retard.heureArrivee).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</Text>
            <Text style={styles.tableCell}>{retard.motif || 'Non renseigné'}</Text>
          </View>
        ))}
      </View>
    </Page>
  </Document>
);


const ITEMS_PER_PAGE = 5;
const toDay = (d) => (d ? new Date(d).toISOString().split('T')[0] : '');
const hhmm = (d) => (d ? new Date(d).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : 'Non renseigné');

const RetardsList = () => {
  const [retards, setRetards] = useState([]);
  const [firstLoad, setFirstLoad] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedRetard, setSelectedRetard] = useState(null);
  const [modalMode, setModalMode] = useState('edit');
  const { run } = useOperation();

  const [selectedLevel, setSelectedLevel] = useState('L1');
  const [filterDate, setFilterDate] = useState('');
  const [filterMatiere, setFilterMatiere] = useState('');
  const [currentPage, setCurrentPage] = useState(1);

  const loadRetards = useCallback(async () => {
    try {
      const response = await getRetardsByNiveau(selectedLevel);
      setRetards(response.data || []);
    } catch {
      toast.error('Erreur lors du chargement des retards');
      setRetards([]);
    } finally {
      setFirstLoad(false);
    }
  }, [selectedLevel]);

  useEffect(() => {
    loadRetards();
  }, [loadRetards]);

  const filtered = useMemo(
    () =>
      retards.filter((r) => {
        const dateMatch = !filterDate || toDay(r.date) === filterDate;
        const matiereMatch = !filterMatiere || r.matiere?.toLowerCase().includes(filterMatiere.toLowerCase());
        return dateMatch && matiereMatch;
      }),
    [retards, filterDate, filterMatiere]
  );

  const hasSearch = Boolean(filterDate || filterMatiere);
  const hasFilters = hasSearch || selectedLevel !== 'L1';
  const totalPages = Math.ceil(filtered.length / ITEMS_PER_PAGE);
  const currentItems = filtered.slice((currentPage - 1) * ITEMS_PER_PAGE, currentPage * ITEMS_PER_PAGE);

  const resetFilters = () => {
    setSelectedLevel('L1');
    setFilterDate('');
    setFilterMatiere('');
    setCurrentPage(1);
  };

  const openModal = (retard, mode) => {
    setModalMode(mode);
    setSelectedRetard(retard);
    setIsModalOpen(true);
  };


  const handleSave = (id, data) =>
    run('update', async () => {
      await updateRetard(id, data);
      setRetards((prev) => prev.map((x) => (x.id === id ? { ...x, ...data } : x)));
    });

  if (firstLoad) return <PageLoader />;

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="p-2">
      <h1 className="mb-4 text-2xl font-bold">Listes des retards</h1>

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
        {filtered.length > 0 && (
          <div className="flex flex-wrap gap-3 sm:ml-auto">
            <PDFDownloadLink document={<RetardsPDF retards={filtered} />} fileName="retards.pdf" className={BTN_ADD}>
              {({ loading }) => (
                <>
                  <ArrowDownTrayIcon className="h-5 w-5" />
                  {loading ? 'Génération PDF…' : 'Exporter en PDF'}
                </>
              )}
            </PDFDownloadLink>
          </div>
        )}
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
              {['Photo', 'Numéro Inscription', 'Nom Complet', 'Date', 'Matière', "Heure d'arrivée", 'Motif', 'Actions'].map((h) => (
                <th key={h} className={TH}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200 bg-white dark:divide-slate-700 dark:bg-slate-900">
            {currentItems.map((retard) => (
              <tr key={retard.id} className="transition-colors hover:bg-theme-50 dark:hover:bg-slate-800/60">
                <td className="px-6 py-4">
                  <Avatar src={retard.etudiant?.photo} name={retard.etudiant?.nomComplet} className="h-12 w-12" />
                </td>
                <td className="px-6 py-4">{retard.etudiant?.numeroInscription}</td>
                <td className="px-6 py-4">{retard.etudiant?.nomComplet}</td>
                <td className="px-6 py-4">{retard.date ? new Date(retard.date).toLocaleDateString() : 'Non renseigné'}</td>
                <td className="px-6 py-4">{retard.matiere || 'Non renseigné'}</td>
                <td className="px-6 py-4">{hhmm(retard.heureArrivee)}</td>
                <td className="px-6 py-4">{retard.motif || 'Non renseigné'}</td>
                <td className="whitespace-nowrap px-6 py-4">
                  <ActionGroup onView={() => openModal(retard, 'view')} onEdit={() => openModal(retard, 'edit')} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {filtered.length === 0 &&
          (retards.length === 0 && !hasSearch ? (
            <EmptyState
              entity="retard(s)"
              title={`Aucun retard enregistré en ${selectedLevel}`}
              description="Aucun retard n'a été enregistré à ce niveau pour le moment."
              icon={ClockIcon}
              tips={[
                { icon: ClipboardDocumentCheckIcon, title: 'Passez par les présences', text: 'Un retard est créé lorsqu’une présence est marquée « Retard ».' },
                { icon: CalendarDaysIcon, title: 'Changez de niveau', text: 'Les retards sont classés par niveau, de la L1 au M2.' },
                { icon: ClockIcon, title: 'Heure d’entrée', text: 'L’heure d’entrée de chaque niveau se règle dans la section Présences.' },
              ]}
            />
          ) : (
            <EmptyState
              filtered
              entity="retard(s)"
              title="Aucun retard trouvé"
              description={<>Aucun retard ne correspond à votre <b className="text-theme-600">recherche</b> ou à vos <b className="text-fuchsia-500">filtres</b>.</>}
              onReset={resetFilters}
            />
          ))}
        {retards.length === 0 && !hasSearch && (
          <div className="pb-8 text-center">
            <Link to="/presences" className={BTN_ADD}>
              Aller à la section présences <ArrowRightIcon className="h-5 w-5" />
            </Link>
          </div>
        )}
      </div>

      <Pager page={currentPage} totalPages={totalPages} onChange={setCurrentPage} />

      <RetardModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} onSubmit={handleSave} mode={modalMode} retard={selectedRetard} />
    </motion.div>
  );
};
export default RetardsList;
