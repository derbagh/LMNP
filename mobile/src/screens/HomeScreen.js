import React, { useState } from 'react';
import {
  View, Text, FlatList, TouchableOpacity, StyleSheet,
  SafeAreaView, Alert, StatusBar,
} from 'react-native';
import { useApp } from '../context/AppContext';

const CURRENT_YEAR = new Date().getFullYear();

function formatAmount(n) {
  return new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'EUR' }).format(n ?? 0);
}

function PropertyCard({ bien, total, count, onPress, onLongPress }) {
  return (
    <TouchableOpacity
      style={styles.propertyCard}
      onPress={onPress}
      onLongPress={onLongPress}
      activeOpacity={0.8}
    >
      <View style={styles.propertyHeader}>
        <View style={styles.propertyIcon}>
          <Text style={styles.propertyIconText}>🏠</Text>
        </View>
        <View style={{ flex: 1 }}>
          <Text style={styles.propertyName} numberOfLines={1}>{bien.nom}</Text>
          <Text style={styles.propertyAddress} numberOfLines={1}>
            {bien.adresse ? `${bien.adresse}, ${bien.ville}` : bien.ville}
          </Text>
        </View>
      </View>

      <View style={styles.propertyStats}>
        <View style={styles.stat}>
          <Text style={styles.statValue}>{formatAmount(total)}</Text>
          <Text style={styles.statLabel}>Dépenses {CURRENT_YEAR}</Text>
        </View>
        <View style={styles.statDivider} />
        <View style={styles.stat}>
          <Text style={styles.statValue}>{count}</Text>
          <Text style={styles.statLabel}>Justificatifs</Text>
        </View>
      </View>

      <View style={styles.tagRow}>
        <View style={styles.tag}>
          <Text style={styles.tagText}>{typeLocationLabel(bien.typeLocation)}</Text>
        </View>
      </View>
    </TouchableOpacity>
  );
}

function typeLocationLabel(t) {
  const map = {
    meuble_classique: 'Meublé classique',
    meuble_tourisme: 'Meublé de tourisme',
    colocation: 'Colocation meublée',
    chambre_hote: 'Chambre d\'hôtes',
  };
  return map[t] ?? t ?? 'Meublé';
}

export default function HomeScreen({ navigation }) {
  const { biens, deleteBien, getTotalForBien, getDepensesForBien } = useApp();

  const handleLongPress = (bien) => {
    Alert.alert(
      bien.nom,
      'Que souhaitez-vous faire ?',
      [
        { text: 'Modifier', onPress: () => navigation.navigate('AddProperty', { bien }) },
        {
          text: 'Supprimer', style: 'destructive',
          onPress: () => Alert.alert(
            'Supprimer ce bien ?',
            'Toutes les dépenses associées seront également supprimées.',
            [
              { text: 'Annuler', style: 'cancel' },
              { text: 'Supprimer', style: 'destructive', onPress: () => deleteBien(bien.id) },
            ],
          ),
        },
        { text: 'Annuler', style: 'cancel' },
      ],
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#FFFFFF" />

      <View style={styles.header}>
        <View>
          <Text style={styles.headerTitle}>Mes Meublés</Text>
          <Text style={styles.headerSub}>Exercice {CURRENT_YEAR}</Text>
        </View>
        <TouchableOpacity
          style={styles.settingsBtn}
          onPress={() => navigation.navigate('Settings')}
        >
          <Text style={{ fontSize: 22 }}>⚙️</Text>
        </TouchableOpacity>
      </View>

      <FlatList
        data={biens}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Text style={styles.emptyIcon}>🏠</Text>
            <Text style={styles.emptyTitle}>Aucun bien enregistré</Text>
            <Text style={styles.emptySub}>Ajoutez votre premier bien loué pour commencer.</Text>
          </View>
        }
        renderItem={({ item }) => (
          <PropertyCard
            bien={item}
            total={getTotalForBien(item.id, CURRENT_YEAR)}
            count={getDepensesForBien(item.id).filter((d) =>
              d.date?.startsWith(String(CURRENT_YEAR)),
            ).length}
            onPress={() => navigation.navigate('Property', { bienId: item.id })}
            onLongPress={() => handleLongPress(item)}
          />
        )}
      />

      <TouchableOpacity
        style={styles.fab}
        onPress={() => navigation.navigate('AddProperty')}
        activeOpacity={0.85}
      >
        <Text style={styles.fabText}>+ Ajouter un bien</Text>
      </TouchableOpacity>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8FAFC' },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 14,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  headerTitle: { fontSize: 22, fontWeight: '800', color: '#111827' },
  headerSub: { fontSize: 13, color: '#6B7280', marginTop: 2 },
  settingsBtn: { padding: 6 },
  list: { padding: 16, paddingBottom: 100 },

  propertyCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOpacity: 0.07,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 3 },
    elevation: 3,
  },
  propertyHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 14 },
  propertyIcon: {
    width: 48,
    height: 48,
    borderRadius: 12,
    backgroundColor: '#EEF2FF',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  propertyIconText: { fontSize: 24 },
  propertyName: { fontSize: 16, fontWeight: '700', color: '#111827' },
  propertyAddress: { fontSize: 13, color: '#6B7280', marginTop: 2 },
  propertyStats: {
    flexDirection: 'row',
    backgroundColor: '#F8FAFC',
    borderRadius: 10,
    padding: 12,
    marginBottom: 12,
  },
  stat: { flex: 1, alignItems: 'center' },
  statValue: { fontSize: 18, fontWeight: '700', color: '#4F46E5' },
  statLabel: { fontSize: 11, color: '#9CA3AF', marginTop: 2 },
  statDivider: { width: 1, backgroundColor: '#E5E7EB' },
  tagRow: { flexDirection: 'row', gap: 6 },
  tag: {
    backgroundColor: '#EEF2FF',
    borderRadius: 6,
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  tagText: { fontSize: 12, color: '#4F46E5', fontWeight: '500' },

  empty: { alignItems: 'center', paddingTop: 80 },
  emptyIcon: { fontSize: 56, marginBottom: 16 },
  emptyTitle: { fontSize: 18, fontWeight: '700', color: '#374151', marginBottom: 6 },
  emptySub: { fontSize: 14, color: '#9CA3AF', textAlign: 'center', paddingHorizontal: 32 },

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
