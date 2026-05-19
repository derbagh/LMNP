import React, { useMemo, useState } from 'react';
import {
  View, Text, FlatList, TouchableOpacity, StyleSheet,
  SafeAreaView, SectionList,
} from 'react-native';
import { useApp } from '../context/AppContext';
import ExpenseCard from '../components/ExpenseCard';
import { CATEGORIES, getCategoryById } from '../utils/categories';

const CURRENT_YEAR = new Date().getFullYear();

function formatAmount(n) {
  return new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'EUR' }).format(n ?? 0);
}

function SummaryRow({ cat, total }) {
  if (!cat || total === 0) return null;
  return (
    <View style={[styles.summaryRow, { borderLeftColor: cat.color }]}>
      <Text style={styles.summaryIcon}>{cat.icon}</Text>
      <Text style={styles.summaryLabel} numberOfLines={1}>{cat.label}</Text>
      <Text style={[styles.summaryAmount, { color: cat.color }]}>{formatAmount(total)}</Text>
    </View>
  );
}

export default function PropertyScreen({ navigation, route }) {
  const { bienId } = route.params;
  const { biens, getDepensesForBien, deleteDepense } = useApp();

  const bien = biens.find((b) => b.id === bienId);
  const [year, setYear] = useState(CURRENT_YEAR);

  const allDepenses = getDepensesForBien(bienId);
  const depenses = useMemo(() =>
    allDepenses
      .filter((d) => !d.date || d.date.startsWith(String(year)))
      .sort((a, b) => (b.date ?? '').localeCompare(a.date ?? '')),
  [allDepenses, year]);

  const totalDeductible = depenses.reduce(
    (sum, d) => sum + (d.montantDeductible ?? d.montant ?? 0), 0,
  );

  const byCategory = useMemo(() => {
    const map = {};
    depenses.forEach((d) => {
      map[d.categorie] = (map[d.categorie] ?? 0) + (d.montantDeductible ?? d.montant ?? 0);
    });
    return map;
  }, [depenses]);

  const years = useMemo(() => {
    const ys = new Set(allDepenses.map((d) => d.date?.substring(0, 4)).filter(Boolean));
    ys.add(String(CURRENT_YEAR));
    return [...ys].sort((a, b) => b - a);
  }, [allDepenses]);

  return (
    <SafeAreaView style={styles.container}>
      <FlatList
        data={depenses}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        ListHeaderComponent={
          <>
            {/* Year selector */}
            <View style={styles.yearRow}>
              {years.map((y) => (
                <TouchableOpacity
                  key={y}
                  style={[styles.yearBtn, year === Number(y) && styles.yearBtnActive]}
                  onPress={() => setYear(Number(y))}
                >
                  <Text style={[styles.yearText, year === Number(y) && styles.yearTextActive]}>{y}</Text>
                </TouchableOpacity>
              ))}
            </View>

            {/* Total */}
            <View style={styles.totalCard}>
              <Text style={styles.totalLabel}>Total déductible {year}</Text>
              <Text style={styles.totalAmount}>{formatAmount(totalDeductible)}</Text>
              <Text style={styles.totalSub}>{depenses.length} justificatif{depenses.length > 1 ? 's' : ''}</Text>
            </View>

            {/* Category summary */}
            {Object.entries(byCategory).length > 0 && (
              <View style={styles.summaryCard}>
                <Text style={styles.summaryTitle}>Répartition</Text>
                {CATEGORIES.map((cat) =>
                  byCategory[cat.id] ? (
                    <SummaryRow key={cat.id} cat={cat} total={byCategory[cat.id]} />
                  ) : null,
                )}
              </View>
            )}

            {depenses.length > 0 && (
              <Text style={styles.sectionHeader}>Justificatifs</Text>
            )}
          </>
        }
        ListEmptyComponent={
          <View style={styles.empty}>
            <Text style={styles.emptyIcon}>🧾</Text>
            <Text style={styles.emptyTitle}>Aucune dépense en {year}</Text>
            <Text style={styles.emptySub}>Appuyez sur + pour ajouter un justificatif.</Text>
          </View>
        }
        renderItem={({ item }) => (
          <ExpenseCard
            depense={item}
            onPress={() => navigation.navigate('ExpenseDetail', { depenseId: item.id })}
          />
        )}
      />

      <TouchableOpacity
        style={styles.fab}
        onPress={() => navigation.navigate('AddExpense', { bienId })}
        activeOpacity={0.85}
      >
        <Text style={styles.fabText}>+ Ajouter une dépense</Text>
      </TouchableOpacity>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8FAFC' },
  list: { padding: 16, paddingBottom: 100 },

  yearRow: { flexDirection: 'row', gap: 8, marginBottom: 16 },
  yearBtn: {
    borderRadius: 8,
    paddingHorizontal: 14,
    paddingVertical: 7,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  yearBtnActive: { backgroundColor: '#4F46E5', borderColor: '#4F46E5' },
  yearText: { fontSize: 14, fontWeight: '600', color: '#6B7280' },
  yearTextActive: { color: '#FFFFFF' },

  totalCard: {
    backgroundColor: '#4F46E5',
    borderRadius: 16,
    padding: 20,
    alignItems: 'center',
    marginBottom: 12,
  },
  totalLabel: { fontSize: 13, color: '#A5B4FC', fontWeight: '500' },
  totalAmount: { fontSize: 32, fontWeight: '800', color: '#FFFFFF', marginTop: 4 },
  totalSub: { fontSize: 12, color: '#A5B4FC', marginTop: 4 },

  summaryCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 14,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 1,
  },
  summaryTitle: { fontSize: 13, fontWeight: '700', color: '#6B7280', marginBottom: 10 },
  summaryRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 6,
    borderLeftWidth: 3,
    paddingLeft: 10,
    marginBottom: 4,
  },
  summaryIcon: { fontSize: 16, marginRight: 8 },
  summaryLabel: { flex: 1, fontSize: 13, color: '#374151', fontWeight: '500' },
  summaryAmount: { fontSize: 14, fontWeight: '700' },

  sectionHeader: {
    fontSize: 13,
    fontWeight: '700',
    color: '#6B7280',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 8,
  },

  empty: { alignItems: 'center', paddingTop: 60 },
  emptyIcon: { fontSize: 48, marginBottom: 12 },
  emptyTitle: { fontSize: 16, fontWeight: '700', color: '#374151', marginBottom: 4 },
  emptySub: { fontSize: 13, color: '#9CA3AF', textAlign: 'center' },

  fab: {
    position: 'absolute',
    bottom: 24,
    left: 16,
    right: 16,
    backgroundColor: '#4F46E5',
    borderRadius: 14,
    paddingVertical: 16,
    alignItems: 'center',
    shadowColor: '#4F46E5',
    shadowOpacity: 0.4,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 4 },
    elevation: 8,
  },
  fabText: { color: '#FFFFFF', fontSize: 16, fontWeight: '700' },
});
