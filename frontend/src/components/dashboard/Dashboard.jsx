// src/components/dashboard/Dashboard.jsx
import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { toast } from 'react-toastify';
import Card from './Card';
import { AbsenceIcon, LateIcon, PresenceIcon, StudentIcon, TeacherIcon } from './CardIcons';
import PageLoader from '../common/PageLoader';
import BarChart from './BarChart';
import PieChart from './PieChart';
import DonutChart from './DonutChart';
import LineChart from './LineChart';
import { getEtudiants, getEnseignants, getPresences, getAbsences, getRetards } from '../../services/api';

const LEVELS = ['L1', 'L2', 'L3', 'M1', 'M2'];

const byLevel = (data, status) =>
  LEVELS.map((level) => data.filter((item) => item.niveau === level && (!status || item.statut === status)).length);

/** Carte de graphique ; affiche un message plutôt qu'un cadre vide s'il n'y a rien à montrer. */
const ChartCard = ({ title, empty, className = '', children }) => (
  <div className={`rounded-lg bg-slate-200 dark:bg-slate-900 ${className}`}>
    <p className="p-3 text-xl font-bold">{title}</p>
    <div className="relative h-[300px]">
      {empty && (
        <p className="absolute inset-0 z-10 flex items-center justify-center px-6 text-center text-sm text-gray-500">
          Aucune donnée à afficher pour le moment
        </p>
      )}
      {children}
    </div>
  </div>
);

const Dashboard = () => {
  const [data, setData] = useState({ etudiants: [], enseignants: [], presences: [], absences: [], retards: [] });
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        // Les cinq requêtes partent en parallèle
        const [etudiants, enseignants, presences, absences, retards] = await Promise.all([
          getEtudiants(), getEnseignants(), getPresences(), getAbsences(), getRetards(),
        ]);
        if (!cancelled) {
          setData({
            etudiants: etudiants.data,
            enseignants: enseignants.data,
            presences: presences.data,
            absences: absences.data,
            retards: retards.data,
          });
        }
      } catch (error) {
        console.error('Erreur lors du chargement des données:', error);
        if (!cancelled) toast.error('Impossible de charger les données du tableau de bord');
      } finally {
        if (!cancelled) setLoaded(true);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const { etudiants, enseignants, presences, absences, retards } = data;
  const etudiantsData = byLevel(etudiants);
  const presencesData = byLevel(presences, 'PRESENT');
  const absencesData = byLevel(absences, 'ABSENT');
  const retardsData = byLevel(retards);
  const isEmpty = (values) => values.every((v) => v === 0);

  if (!loaded) return <PageLoader />;

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
      <h1 className="mb-4 text-2xl font-bold">Dashboard</h1>

      <div className="grid gap-4 min-[500px]:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-5">
        <Card icon={StudentIcon} group={1} title="Nombres des étudiants" data={etudiants.length} />
        <Card icon={TeacherIcon} group={1} title="Nombres des enseignants" data={enseignants.length} />
        <Card icon={PresenceIcon} group={2} title="Nombres des Présences" data={presences.filter((p) => p.statut === 'PRESENT').length} />
        <Card icon={AbsenceIcon} group={2} title="Nombres des Absences" data={absences.filter((a) => a.statut === 'ABSENT').length} />
        <Card icon={LateIcon} group={1} title="Nombres des Retards" data={retards.length} />
      </div>

      <div className="mt-6 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        <ChartCard title="Nombre des étudiants par classe">
          <BarChart name="Nombre étudiants par classe" data={etudiantsData} categories={LEVELS} />
        </ChartCard>
        <ChartCard title="Nombre des étudiants Présents" empty={isEmpty(presencesData)}>
          {!isEmpty(presencesData) && <PieChart name="Nombre étudiants par classe" data={presencesData} labels={LEVELS} />}
        </ChartCard>
        <ChartCard title="Nombre des étudiants en Retards">
          <BarChart name="Nombre étudiants par classe" data={retardsData} categories={LEVELS} />
        </ChartCard>
        <ChartCard title="Nombre des étudiants Absents" empty={isEmpty(absencesData)}>
          {!isEmpty(absencesData) && <DonutChart name="Nombre étudiants par classe" data={absencesData} labels={LEVELS} />}
        </ChartCard>
        <ChartCard title="Nombre des étudiants par classe" className="md:col-span-2 xl:col-span-2">
          <LineChart name="Nombre étudiants par classe" data={etudiantsData} categories={LEVELS} />
        </ChartCard>
      </div>
    </motion.div>
  );
};

export default Dashboard;
