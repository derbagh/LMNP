import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Image } from 'react-native';
import { getCategoryById } from '../utils/categories';

function formatDate(dateStr) {
  if (!dateStr) return '';
  const [y, m, d] = dateStr.split('-');
  return `${d}/${m}/${y}`;
}

function formatAmount(amount) {
  if (amount == null) return '–';
  return new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'EUR' }).format(amount);
}

export default function ExpenseCard({ depense, onPress }) {
  const cat = getCategoryById(depense.categorie);

  return (
    <TouchableOpacity style={styles.card} onPress={onPress} activeOpacity={0.75}>
      <View style={[styles.iconWrap, { backgroundColor: cat?.bg ?? '#F3F4F6' }]}>
        <Text style={styles.icon}>{cat?.icon ?? '📄'}</Text>
      </View>

      <View style={styles.info}>
        <Text style={styles.fournisseur} numberOfLines={1}>
          {depense.fournisseur || cat?.label || 'Dépense'}
        </Text>
        <Text style={styles.sub} numberOfLines={1}>
          {depense.sousCategorie
            ? `${depense.sousCategorie} · ${formatDate(depense.date)}`
            : formatDate(depense.date)}
        </Text>
        {depense.description ? (
          <Text style={styles.desc} numberOfLines={1}>{depense.description}</Text>
        ) : null}
      </View>

      <View style={styles.right}>
        <Text style={styles.amount}>{formatAmount(depense.montantDeductible ?? depense.montant)}</Text>
        {depense.montantDeductible != null && depense.montant != null &&
          depense.montantDeductible !== depense.montant ? (
          <Text style={styles.amountTotal}>{formatAmount(depense.montant)}</Text>
        ) : null}
        {depense.photoUri ? <Text style={styles.photoTag}>📎</Text> : null}
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 12,
    marginBottom: 8,
    shadowColor: '#000',
    shadowOpacity: 0.06,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 2 },
    elevation: 2,
  },
  iconWrap: {
    width: 44,
    height: 44,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  icon: { fontSize: 22 },
  info: { flex: 1, marginRight: 8 },
  fournisseur: { fontSize: 14, fontWeight: '600', color: '#111827' },
  sub: { fontSize: 12, color: '#6B7280', marginTop: 2 },
  desc: { fontSize: 12, color: '#9CA3AF', marginTop: 1 },
  right: { alignItems: 'flex-end' },
  amount: { fontSize: 15, fontWeight: '700', color: '#111827' },
  amountTotal: { fontSize: 11, color: '#9CA3AF', textDecorationLine: 'line-through' },
  photoTag: { fontSize: 12, marginTop: 4 },
});
