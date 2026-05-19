import React, { useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, StyleSheet,
  SafeAreaView, ScrollView, Alert, Linking,
} from 'react-native';
import { useApp } from '../context/AppContext';

export default function SettingsScreen({ navigation }) {
  const { settings, updateSettings, depenses, biens } = useApp();
  const [apiKey, setApiKey] = useState(settings.anthropicApiKey ?? '');
  const [saving, setSaving] = useState(false);
  const [showKey, setShowKey] = useState(false);

  const handleSave = async () => {
    setSaving(true);
    await updateSettings({ anthropicApiKey: apiKey.trim() });
    setSaving(false);
    Alert.alert('Enregistré', 'Clé API mise à jour.');
  };

  const handleExport = async () => {
    const { default: Sharing } = await import('expo-sharing');
    const { default: FileSystem } = await import('expo-file-system');

    const header = 'Date,Bien,Catégorie,Sous-catégorie,Fournisseur,Description,Montant total,Montant déductible\n';
    const rows = depenses.map((d) => {
      const bien = biens.find((b) => b.id === d.bienId);
      const escape = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`;
      return [
        d.date ?? '',
        escape(bien?.nom ?? ''),
        d.categorie ?? '',
        escape(d.sousCategorie ?? ''),
        escape(d.fournisseur ?? ''),
        escape(d.description ?? ''),
        String(d.montant ?? 0),
        String(d.montantDeductible ?? d.montant ?? 0),
      ].join(',');
    });

    const csv = header + rows.join('\n');
    const fileUri = FileSystem.documentDirectory + 'lmnp_depenses.csv';
    await FileSystem.writeAsStringAsync(fileUri, csv, { encoding: FileSystem.EncodingType.UTF8 });

    if (await Sharing.isAvailableAsync()) {
      await Sharing.shareAsync(fileUri, { mimeType: 'text/csv', UTI: 'public.comma-separated-values-text' });
    } else {
      Alert.alert('Export', `Fichier disponible à : ${fileUri}`);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scroll}>

        <Text style={styles.sectionLabel}>Clé API Anthropic (OCR)</Text>

        <View style={styles.card}>
          <Text style={styles.cardDesc}>
            Nécessaire pour la lecture automatique des justificatifs. La clé est stockée uniquement sur cet appareil.
          </Text>
          <TouchableOpacity
            onPress={() => Linking.openURL('https://console.anthropic.com/settings/keys')}
          >
            <Text style={styles.link}>Obtenir une clé API →</Text>
          </TouchableOpacity>

          <View style={styles.inputRow}>
            <TextInput
              style={[styles.input, { flex: 1 }]}
              value={apiKey}
              onChangeText={setApiKey}
              placeholder="sk-ant-…"
              placeholderTextColor="#9CA3AF"
              secureTextEntry={!showKey}
              autoCapitalize="none"
              autoCorrect={false}
            />
            <TouchableOpacity style={styles.showBtn} onPress={() => setShowKey(!showKey)}>
              <Text style={styles.showBtnText}>{showKey ? '🙈' : '👁'}</Text>
            </TouchableOpacity>
          </View>

          <TouchableOpacity
            style={[styles.btn, saving && styles.btnDisabled]}
            onPress={handleSave}
            disabled={saving}
          >
            <Text style={styles.btnText}>{saving ? 'Enregistrement…' : 'Enregistrer'}</Text>
          </TouchableOpacity>
        </View>

        <Text style={styles.sectionLabel}>Données</Text>

        <View style={styles.card}>
          <View style={styles.statRow}>
            <View style={styles.stat}>
              <Text style={styles.statValue}>{biens.length}</Text>
              <Text style={styles.statLabel}>Biens</Text>
            </View>
            <View style={styles.stat}>
              <Text style={styles.statValue}>{depenses.length}</Text>
              <Text style={styles.statLabel}>Dépenses</Text>
            </View>
            <View style={styles.stat}>
              <Text style={styles.statValue}>
                {depenses.reduce((s, d) => s + (d.montantDeductible ?? d.montant ?? 0), 0).toFixed(0)} €
              </Text>
              <Text style={styles.statLabel}>Total</Text>
            </View>
          </View>

          <TouchableOpacity style={[styles.btn, { backgroundColor: '#10B981' }]} onPress={handleExport}>
            <Text style={styles.btnText}>📤 Exporter en CSV</Text>
          </TouchableOpacity>
        </View>

        <Text style={styles.sectionLabel}>À propos</Text>
        <View style={styles.card}>
          <Text style={styles.about}>LMNP Dépenses v1.0</Text>
          <Text style={styles.aboutSub}>
            Application de collecte de justificatifs pour la déclaration LMNP au régime réel simplifié.
            Barème kilométrique 2024.
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8FAFC' },
  scroll: { padding: 16, paddingBottom: 48 },
  sectionLabel: {
    fontSize: 13,
    fontWeight: '700',
    color: '#6B7280',
    letterSpacing: 0.5,
    textTransform: 'uppercase',
    marginTop: 20,
    marginBottom: 8,
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 16,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 1,
  },
  cardDesc: { fontSize: 13, color: '#6B7280', marginBottom: 6 },
  link: { fontSize: 13, color: '#4F46E5', fontWeight: '600', marginBottom: 12 },
  inputRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 12 },
  input: {
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 11,
    fontSize: 14,
    color: '#111827',
    fontFamily: 'monospace',
  },
  showBtn: { padding: 10 },
  showBtnText: { fontSize: 20 },
  btn: {
    backgroundColor: '#4F46E5',
    borderRadius: 10,
    paddingVertical: 13,
    alignItems: 'center',
  },
  btnDisabled: { opacity: 0.6 },
  btnText: { color: '#FFFFFF', fontSize: 15, fontWeight: '700' },
  statRow: { flexDirection: 'row', marginBottom: 16 },
  stat: { flex: 1, alignItems: 'center' },
  statValue: { fontSize: 22, fontWeight: '800', color: '#4F46E5' },
  statLabel: { fontSize: 11, color: '#9CA3AF', marginTop: 2 },
  about: { fontSize: 15, fontWeight: '700', color: '#111827', marginBottom: 4 },
  aboutSub: { fontSize: 13, color: '#6B7280', lineHeight: 18 },
});
