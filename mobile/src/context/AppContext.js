import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import uuid from 'react-native-uuid';
import {
  loadBiens, saveBiens,
  loadDepenses, saveDepenses,
  loadSettings, saveSettings,
} from '../utils/storage';

const AppContext = createContext(null);

export function AppProvider({ children }) {
  const [biens, setBiens] = useState([]);
  const [depenses, setDepenses] = useState([]);
  const [settings, setSettings] = useState({ anthropicApiKey: '' });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      const [b, d, s] = await Promise.all([loadBiens(), loadDepenses(), loadSettings()]);
      setBiens(b);
      setDepenses(d);
      setSettings(s);
      setLoading(false);
    })();
  }, []);

  const addBien = useCallback(async (data) => {
    const bien = { id: uuid.v4(), ...data, createdAt: new Date().toISOString() };
    const next = [...biens, bien];
    setBiens(next);
    await saveBiens(next);
    return bien;
  }, [biens]);

  const updateBien = useCallback(async (id, data) => {
    const next = biens.map((b) => (b.id === id ? { ...b, ...data } : b));
    setBiens(next);
    await saveBiens(next);
  }, [biens]);

  const deleteBien = useCallback(async (id) => {
    const nextBiens = biens.filter((b) => b.id !== id);
    const nextDepenses = depenses.filter((d) => d.bienId !== id);
    setBiens(nextBiens);
    setDepenses(nextDepenses);
    await Promise.all([saveBiens(nextBiens), saveDepenses(nextDepenses)]);
  }, [biens, depenses]);

  const addDepense = useCallback(async (data) => {
    const depense = { id: uuid.v4(), ...data, createdAt: new Date().toISOString() };
    const next = [depense, ...depenses];
    setDepenses(next);
    await saveDepenses(next);
    return depense;
  }, [depenses]);

  const updateDepense = useCallback(async (id, data) => {
    const next = depenses.map((d) => (d.id === id ? { ...d, ...data } : d));
    setDepenses(next);
    await saveDepenses(next);
  }, [depenses]);

  const deleteDepense = useCallback(async (id) => {
    const next = depenses.filter((d) => d.id !== id);
    setDepenses(next);
    await saveDepenses(next);
  }, [depenses]);

  const updateSettings = useCallback(async (data) => {
    const next = { ...settings, ...data };
    setSettings(next);
    await saveSettings(next);
  }, [settings]);

  const getDepensesForBien = useCallback((bienId) =>
    depenses.filter((d) => d.bienId === bienId),
  [depenses]);

  const getTotalForBien = useCallback((bienId, year) => {
    return depenses
      .filter((d) => {
        if (d.bienId !== bienId) return false;
        if (year && d.date && !d.date.startsWith(String(year))) return false;
        return true;
      })
      .reduce((sum, d) => sum + (d.montantDeductible ?? d.montant ?? 0), 0);
  }, [depenses]);

  return (
    <AppContext.Provider value={{
      biens, depenses, settings, loading,
      addBien, updateBien, deleteBien,
      addDepense, updateDepense, deleteDepense,
      updateSettings,
      getDepensesForBien, getTotalForBien,
    }}>
      {children}
    </AppContext.Provider>
  );
}

export const useApp = () => {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
};
