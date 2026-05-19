import React, { useState } from 'react';
import {
  View, Text, ScrollView, TouchableOpacity, StyleSheet,
  SafeAreaView, Alert, Image,
} from 'react-native';
import { useApp } from '../context/AppContext';
import { getCategoryById } from '../utils/categories';
import { VEHICULES } from '../utils/kilometrique';

function formatAmount(n) {
  if (n == null) return '–';
  return new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'EUR' }).format(n);
}

function formatDate(s) {
  if (!s) return '–';
  const [y, m, d] = s.split('-');
  return `${d}/${m}/${y}`;
}

function Row({ label, value, valueStyle }) {
  if (!value && value !== 0) return null;
  return (
    <View style={styles.row}>
      <Text style={styles.rowLabel}>{label}</Text>
      <Text style={[styles.rowValue, valueStyle]}>{value}</Text>
    </View>
  );
}

export default function ExpenseDetailScreen({ navigation, route }) {
  const { depenseId } = route.params;
  const { depenses, biens, deleteDepense } = useApp();

  const depense = depenses.find((d) => d.id === depenseId);
  if (!depense) {
    return (
      <SafeAreaView style={styles.container}>
        <Text style={{ padding: 20, color: '#6B7280' }}>Dépense introuvable.</Text>
      </SafeAreaView>
    );
  }

  const cat = getCategoryById(depense.categorie);
  const bien = biens.find((b) => b.id === depense.bienId);

  const handleDelete = () => {
    Alert.alert(
      'Supprimer cette dépense ?',
      'Cette action est irréversible.',
      [
        { text: 'Annuler', style: 'cancel' },
        {
          text: 'Supprimer',
          style: 'destructive',
          onPress: async () => {
            await deleteDepense(depenseId);
            navigation.goBack();
          },
        },
      ],
    );
  };

  const hasDiff =
    depense.montantDeductible != null &&
    depense.montant != null &&
    depense.montantDeductible !== depense.montant;

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scroll}>

        {/* Photo */}
        {depense.photoUri && (
          <Image
            source={{ uri: depense.photoUri }}
            style={styles.photo}
            resizeMode="cover"
          />
        )}

        {/* Category banner */}
        <View style={[styles.catBanner, { backgroundColor: cat?.bg ?? '#F3F4F6', borderLeftColor: cat?.color ?? '#6B7280' }]}>
          <Text style={styles.catIcon}>{cat?.icon ?? '📄'}</Text>
          <View>
            <Text style={[styles.catLabel, { color: cat?.color ?? '#374151' }]}>{cat?.label ?? '–'}</Text>
            {depense.sousCategorie ? (
              <Text style={styles.catSub}>{depense.sousCategorie}</Text>
            ) : null}
          </View>
        </View>

        {/* Main amounts */}
        <View style={styles.amountCard}>
          <View style={styles.amountItem}>
            <Text style={styles.amountItemLabel}>Montant total</Text>
            <Text style={styles.amountItemValue}>{formatAmount(depense.montant)}</Text>
          </View>
          {hasDiff && (
            <>
              <View style={styles.amountDivider} />
              <View style={styles.amountItem}>
                <Text style={styles.amountItemLabel}>Montant déductible</Text>
                <Text style={[styles.amountItemValue, { color: '#10B981' }]}>
                  {formatAmount(depense.montantDeductible)}
                </Text>
              </View>
            </>
          )}
        </View>

        {/* Details */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Informations</Text>
          <Row label="Date" value={formatDate(depense.date)} />
          <Row label="Fournisseur" value={depense.fournisseur} />
          <Row label="Description" value={depense.description} />
          <Row label="Bien concerné" value={bien?.nom} />
        </View>

        {/* Kilometric details */}
        {depense.categorie === 'kilometrique' && (
          <View style={styles.card}>
            <Text style={styles.cardTitle}>Détail kilométrique</Text>
            <Row label="Type de véhicule" value={VEHICULES[depense.typeVehicule]?.label} />
            <Row
              label="Puissance fiscale"
              value={VEHICULES[depense.typeVehicule]?.puissances.find(p => p.id === depense.puissance)?.label}
            />
            <Row label="Km du trajet" value={`${depense.kmTrajet} km`} />
            <Row label="Km annuels" value={`${depense.kmAnnuels} km`} />
            <Row
              label="Indemnité calculée"
              value={formatAmount(depense.montantDeductible)}
              valueStyle={{ color: '#10B981', fontWeight: '700' }}
            />
          </View>
        )}

        {/* Mixed expenses detail */}
        {depense.categorie === 'frais_mixtes' && (
          <View style={styles.card}>
            <Text style={styles.cardTitle}>Dépense mixte</Text>
            <Row label="Montant total" value={formatAmount(depense.montant)} />
            <Row label="Part professionnelle" value={`${depense.pourcentagePro}%`} />
            <Row
              label="Montant déductible"
              value={formatAmount(depense.montantDeductible)}
              valueStyle={{ color: '#10B981', fontWeight: '700' }}
            />
          </View>
        )}

        {/* Metadata */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Métadonnées</Text>
          <Row label="Créée le" value={depense.createdAt ? formatDate(depense.createdAt.split('T')[0]) : '–'} />
          <Row label="Justificatif photo" value={depense.photoUri ? 'Oui' : 'Non'} />
        </View>

        <TouchableOpacity style={styles.deleteBtn} onPress={handleDelete}>
          <Text style={styles.deleteBtnText}>Supprimer cette dépense</Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8FAFC' },
  scroll: { paddingBottom: 48 },

  photo: { width: '100%', height: 220 },

  catBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderLeftWidth: 5,
    marginBottom: 1,
    gap: 12,
  },
  catIcon: { fontSize: 28 },
  catLabel: { fontSize: 17, fontWeight: '700' },
  catSub: { fontSize: 13, color: '#6B7280', marginTop: 2 },

  amountCard: {
    flexDirection: 'row',
    backgroundColor: '#FFFFFF',
    margin: 16,
    borderRadius: 14,
    padding: 16,
    shadowColor: '#000',
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 2,
  },
  amountItem: { flex: 1, alignItems: 'center' },
  amountItemLabel: { fontSize: 12, color: '#9CA3AF', fontWeight: '500' },
  amountItemValue: { fontSize: 24, fontWeight: '800', color: '#111827', marginTop: 4 },
  amountDivider: { width: 1, backgroundColor: '#E5E7EB', marginHorizontal: 8 },

  card: {
    backgroundColor: '#FFFFFF',
    marginHorizontal: 16,
    marginBottom: 12,
    borderRadius: 14,
    padding: 16,
    shadowColor: '#000',
    shadowOpacity: 0.04,
    shadowRadius: 4,
    elevation: 1,
  },
  cardTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: '#6B7280',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 12,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 7,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  rowLabel: { fontSize: 14, color: '#6B7280' },
  rowValue: { fontSize: 14, color: '#111827', fontWeight: '600', maxWidth: '60%', textAlign: 'right' },

  deleteBtn: {
    marginHorizontal: 16,
    marginTop: 8,
    backgroundColor: '#FEF2F2',
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#FECACA',
  },
  deleteBtnText: { color: '#EF4444', fontSize: 15, fontWeight: '700' },
});
