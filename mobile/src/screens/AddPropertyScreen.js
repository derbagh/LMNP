import React, { useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, StyleSheet,
  ScrollView, SafeAreaView, Alert, KeyboardAvoidingView, Platform,
} from 'react-native';
import { useApp } from '../context/AppContext';

const TYPE_LOCATIONS = [
  { id: 'meuble_classique', label: 'Meublé classique' },
  { id: 'meuble_tourisme', label: 'Meublé de tourisme' },
  { id: 'colocation', label: 'Colocation meublée' },
  { id: 'chambre_hote', label: 'Chambre d\'hôtes' },
];

function Field({ label, value, onChangeText, placeholder, keyboardType, required }) {
  return (
    <View style={styles.fieldWrap}>
      <Text style={styles.label}>{label}{required ? ' *' : ''}</Text>
      <TextInput
        style={styles.input}
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor="#9CA3AF"
        keyboardType={keyboardType ?? 'default'}
        autoCapitalize="words"
      />
    </View>
  );
}

export default function AddPropertyScreen({ navigation, route }) {
  const existing = route.params?.bien;
  const { addBien, updateBien } = useApp();

  const [nom, setNom] = useState(existing?.nom ?? '');
  const [adresse, setAdresse] = useState(existing?.adresse ?? '');
  const [codePostal, setCodePostal] = useState(existing?.codePostal ?? '');
  const [ville, setVille] = useState(existing?.ville ?? '');
  const [typeLocation, setTypeLocation] = useState(existing?.typeLocation ?? 'meuble_classique');
  const [dateAcquisition, setDateAcquisition] = useState(existing?.dateAcquisition ?? '');
  const [saving, setSaving] = useState(false);

  const handleSave = async () => {
    if (!nom.trim()) {
      Alert.alert('Champ requis', 'Veuillez saisir un nom pour ce bien.');
      return;
    }
    setSaving(true);
    const data = { nom: nom.trim(), adresse, codePostal, ville, typeLocation, dateAcquisition };
    if (existing) {
      await updateBien(existing.id, data);
    } else {
      await addBien(data);
    }
    setSaving(false);
    navigation.goBack();
  };

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
          <Text style={styles.section}>Identification</Text>

          <Field
            label="Nom du bien"
            value={nom}
            onChangeText={setNom}
            placeholder="Ex : Appartement Paris 11e"
            required
          />
          <Field
            label="Adresse"
            value={adresse}
            onChangeText={setAdresse}
            placeholder="12 rue de la Paix"
          />
          <View style={styles.row}>
            <View style={[styles.fieldWrap, { width: 100 }]}>
              <Text style={styles.label}>Code postal</Text>
              <TextInput
                style={styles.input}
                value={codePostal}
                onChangeText={setCodePostal}
                placeholder="75011"
                placeholderTextColor="#9CA3AF"
                keyboardType="number-pad"
              />
            </View>
            <View style={[styles.fieldWrap, { flex: 1 }]}>
              <Text style={styles.label}>Ville</Text>
              <TextInput
                style={styles.input}
                value={ville}
                onChangeText={setVille}
                placeholder="Paris"
                placeholderTextColor="#9CA3AF"
              />
            </View>
          </View>

          <Text style={styles.section}>Type de location</Text>

          <View style={styles.typeGrid}>
            {TYPE_LOCATIONS.map((t) => (
              <TouchableOpacity
                key={t.id}
                style={[styles.typeBtn, typeLocation === t.id && styles.typeBtnActive]}
                onPress={() => setTypeLocation(t.id)}
              >
                <Text style={[styles.typeBtnText, typeLocation === t.id && styles.typeBtnTextActive]}>
                  {t.label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          <Text style={styles.section}>Acquisition</Text>

          <Field
            label="Date d'acquisition"
            value={dateAcquisition}
            onChangeText={setDateAcquisition}
            placeholder="YYYY-MM-DD"
          />

          <TouchableOpacity
            style={[styles.saveBtn, saving && styles.saveBtnDisabled]}
            onPress={handleSave}
            disabled={saving}
          >
            <Text style={styles.saveBtnText}>
              {saving ? 'Enregistrement…' : existing ? 'Mettre à jour' : 'Ajouter ce bien'}
            </Text>
          </TouchableOpacity>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8FAFC' },
  scroll: { padding: 16, paddingBottom: 48 },
  section: {
    fontSize: 13,
    fontWeight: '700',
    color: '#6B7280',
    letterSpacing: 0.5,
    textTransform: 'uppercase',
    marginTop: 20,
    marginBottom: 10,
  },
  fieldWrap: { marginBottom: 12 },
  label: { fontSize: 13, fontWeight: '600', color: '#374151', marginBottom: 6 },
  input: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 15,
    color: '#111827',
  },
  row: { flexDirection: 'row', gap: 10 },
  typeGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 8 },
  typeBtn: {
    borderWidth: 1.5,
    borderColor: '#E5E7EB',
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 10,
    backgroundColor: '#FFFFFF',
  },
  typeBtnActive: { borderColor: '#4F46E5', backgroundColor: '#EEF2FF' },
  typeBtnText: { fontSize: 13, color: '#6B7280', fontWeight: '500' },
  typeBtnTextActive: { color: '#4F46E5', fontWeight: '700' },
  saveBtn: {
    backgroundColor: '#4F46E5',
    borderRadius: 14,
    paddingVertical: 16,
    alignItems: 'center',
    marginTop: 28,
  },
  saveBtnDisabled: { opacity: 0.6 },
  saveBtnText: { color: '#FFFFFF', fontSize: 16, fontWeight: '700' },
});
