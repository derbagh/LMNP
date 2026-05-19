import React, { useState, useCallback } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, StyleSheet,
  ScrollView, SafeAreaView, Alert, ActivityIndicator,
  Image, KeyboardAvoidingView, Platform, Switch,
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { useApp } from '../context/AppContext';
import { extractExpenseFromPhoto } from '../services/claudeOCR';
import CategoryPicker from '../components/CategoryPicker';
import { getCategoryById, CATEGORIES } from '../utils/categories';
import { VEHICULES, calculerIndemnite } from '../utils/kilometrique';

// ─── Helpers ────────────────────────────────────────────────────────────────

function today() {
  return new Date().toISOString().split('T')[0];
}

function Field({ label, value, onChangeText, placeholder, keyboardType, multiline, unit }) {
  return (
    <View style={styles.fieldWrap}>
      <Text style={styles.label}>{label}</Text>
      <View style={styles.inputRow}>
        <TextInput
          style={[styles.input, multiline && styles.inputMulti, unit && { flex: 1 }]}
          value={value}
          onChangeText={onChangeText}
          placeholder={placeholder}
          placeholderTextColor="#9CA3AF"
          keyboardType={keyboardType ?? 'default'}
          multiline={multiline}
          numberOfLines={multiline ? 3 : 1}
          autoCapitalize="sentences"
        />
        {unit ? <Text style={styles.unit}>{unit}</Text> : null}
      </View>
    </View>
  );
}

function Chip({ label, active, onPress }) {
  return (
    <TouchableOpacity
      style={[styles.chip, active && styles.chipActive]}
      onPress={onPress}
    >
      <Text style={[styles.chipText, active && styles.chipTextActive]}>{label}</Text>
    </TouchableOpacity>
  );
}

// ─── Component ───────────────────────────────────────────────────────────────

export default function AddExpenseScreen({ navigation, route }) {
  const { bienId: initialBienId } = route.params ?? {};
  const { biens, addDepense, settings } = useApp();

  // Photo
  const [photoUri, setPhotoUri] = useState(null);
  const [ocrLoading, setOcrLoading] = useState(false);

  // Core fields
  const [bienId, setBienId] = useState(initialBienId ?? biens[0]?.id ?? null);
  const [categorie, setCategorie] = useState(null);
  const [sousCategorie, setSousCategorie] = useState('');
  const [date, setDate] = useState(today());
  const [montant, setMontant] = useState('');
  const [fournisseur, setFournisseur] = useState('');
  const [description, setDescription] = useState('');

  // Kilométrique
  const [typeVehicule, setTypeVehicule] = useState('voiture');
  const [puissance, setPuissance] = useState('5cv');
  const [kmTrajet, setKmTrajet] = useState('');
  const [kmAnnuels, setKmAnnuels] = useState('10000');

  // Frais mixtes
  const [pourcentagePro, setPourcentagePro] = useState('50');

  // UI state
  const [showCategoryPicker, setShowCategoryPicker] = useState(false);
  const [saving, setSaving] = useState(false);

  const cat = getCategoryById(categorie);

  // ── Photo & OCR ─────────────────────────────────────────────────────────

  const handlePhoto = useCallback(async (source) => {
    let result;
    if (source === 'camera') {
      const perm = await ImagePicker.requestCameraPermissionsAsync();
      if (!perm.granted) { Alert.alert('Permission refusée', 'Accès à la caméra nécessaire.'); return; }
      result = await ImagePicker.launchCameraAsync({ quality: 0.8, base64: false });
    } else {
      const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!perm.granted) { Alert.alert('Permission refusée', 'Accès à la galerie nécessaire.'); return; }
      result = await ImagePicker.launchImageLibraryAsync({ quality: 0.8, base64: false });
    }

    if (result.canceled) return;
    const uri = result.assets[0].uri;
    setPhotoUri(uri);
    await runOCR(uri);
  }, [settings.anthropicApiKey]);

  const runOCR = useCallback(async (uri) => {
    if (!settings.anthropicApiKey) {
      Alert.alert(
        'Clé API manquante',
        'Configurez votre clé Anthropic dans les Réglages pour activer la lecture automatique.',
        [{ text: 'OK' }],
      );
      return;
    }
    setOcrLoading(true);
    try {
      const data = await extractExpenseFromPhoto(uri, settings.anthropicApiKey);
      if (data.date) setDate(data.date);
      if (data.montant != null) setMontant(String(data.montant));
      if (data.fournisseur) setFournisseur(data.fournisseur);
      if (data.description) setDescription(data.description);
    } catch (e) {
      Alert.alert('Lecture automatique échouée', e.message);
    } finally {
      setOcrLoading(false);
    }
  }, [settings.anthropicApiKey]);

  // ── Computed amounts ─────────────────────────────────────────────────────

  const montantDeductible = useCallback(() => {
    if (categorie === 'kilometrique') {
      const km = parseFloat(kmTrajet) || 0;
      const kmA = parseFloat(kmAnnuels) || 10000;
      return calculerIndemnite(typeVehicule, puissance, kmA, km);
    }
    if (categorie === 'frais_mixtes') {
      const m = parseFloat(montant) || 0;
      const pct = parseFloat(pourcentagePro) || 0;
      return Math.round(m * pct) / 100;
    }
    return parseFloat(montant) || 0;
  }, [categorie, montant, kmTrajet, kmAnnuels, typeVehicule, puissance, pourcentagePro]);

  // ── Save ─────────────────────────────────────────────────────────────────

  const handleSave = async () => {
    if (!bienId) { Alert.alert('Bien requis', 'Sélectionnez un bien.'); return; }
    if (!categorie) { Alert.alert('Catégorie requise', 'Sélectionnez une catégorie.'); return; }

    const deductible = montantDeductible();
    const total = categorie === 'kilometrique' ? deductible : parseFloat(montant) || 0;

    if (categorie !== 'kilometrique' && total === 0) {
      Alert.alert('Montant requis', 'Saisissez le montant de la dépense.');
      return;
    }

    setSaving(true);
    await addDepense({
      bienId,
      categorie,
      sousCategorie,
      date,
      montant: total,
      montantDeductible: deductible,
      fournisseur,
      description,
      photoUri,
      // kilometrique fields
      ...(categorie === 'kilometrique' && {
        typeVehicule,
        puissance,
        kmTrajet: parseFloat(kmTrajet) || 0,
        kmAnnuels: parseFloat(kmAnnuels) || 0,
      }),
      // frais_mixtes fields
      ...(categorie === 'frais_mixtes' && {
        pourcentagePro: parseFloat(pourcentagePro) || 0,
      }),
    });
    setSaving(false);
    navigation.goBack();
  };

  // ── Render ───────────────────────────────────────────────────────────────

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">

          {/* ── Photo zone ── */}
          <View style={styles.photoSection}>
            {photoUri ? (
              <View style={styles.photoContainer}>
                <Image source={{ uri: photoUri }} style={styles.photo} resizeMode="cover" />
                {ocrLoading && (
                  <View style={styles.ocrOverlay}>
                    <ActivityIndicator color="#FFFFFF" size="large" />
                    <Text style={styles.ocrText}>Lecture en cours…</Text>
                  </View>
                )}
                <TouchableOpacity
                  style={styles.photoChange}
                  onPress={() => Alert.alert('Changer la photo', '', [
                    { text: 'Prendre une photo', onPress: () => handlePhoto('camera') },
                    { text: 'Choisir dans la galerie', onPress: () => handlePhoto('library') },
                    { text: 'Annuler', style: 'cancel' },
                  ])}
                >
                  <Text style={styles.photoChangeText}>Changer</Text>
                </TouchableOpacity>
              </View>
            ) : (
              <View style={styles.photoPlaceholder}>
                <Text style={styles.photoPlaceholderIcon}>📷</Text>
                <Text style={styles.photoPlaceholderTitle}>Ajouter un justificatif</Text>
                <Text style={styles.photoPlaceholderSub}>La lecture OCR remplira les champs automatiquement</Text>
                <View style={styles.photoButtons}>
                  <TouchableOpacity
                    style={[styles.photoBtn, { backgroundColor: '#4F46E5' }]}
                    onPress={() => handlePhoto('camera')}
                  >
                    <Text style={styles.photoBtnText}>📷 Caméra</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={[styles.photoBtn, { backgroundColor: '#6B7280' }]}
                    onPress={() => handlePhoto('library')}
                  >
                    <Text style={styles.photoBtnText}>🖼 Galerie</Text>
                  </TouchableOpacity>
                </View>
              </View>
            )}
          </View>

          {/* ── Bien ── */}
          <Text style={styles.sectionLabel}>Destination du bien *</Text>
          <View style={styles.chips}>
            {biens.map((b) => (
              <Chip key={b.id} label={b.nom} active={bienId === b.id} onPress={() => setBienId(b.id)} />
            ))}
          </View>
          {biens.length === 0 && (
            <Text style={styles.hint}>Aucun bien enregistré. Ajoutez-en un depuis l'accueil.</Text>
          )}

          {/* ── Catégorie ── */}
          <Text style={styles.sectionLabel}>Catégorie *</Text>
          <TouchableOpacity
            style={[styles.catBtn, cat && { borderColor: cat.color, backgroundColor: cat.bg }]}
            onPress={() => setShowCategoryPicker(true)}
          >
            <Text style={styles.catBtnIcon}>{cat?.icon ?? '📂'}</Text>
            <Text style={[styles.catBtnLabel, cat && { color: cat.color }]}>
              {cat?.label ?? 'Choisir une catégorie'}
            </Text>
            <Text style={styles.catBtnChevron}>›</Text>
          </TouchableOpacity>

          {/* ── Sous-catégorie ── */}
          {cat && cat.subcategories.length > 0 && (
            <>
              <Text style={styles.sectionLabel}>Sous-catégorie</Text>
              <View style={styles.chips}>
                {cat.subcategories.map((s) => (
                  <Chip
                    key={s}
                    label={s}
                    active={sousCategorie === s}
                    onPress={() => setSousCategorie(sousCategorie === s ? '' : s)}
                  />
                ))}
              </View>
            </>
          )}

          {/* ── Champs kilométrique ── */}
          {categorie === 'kilometrique' && (
            <View style={styles.specialCard}>
              <Text style={styles.specialCardTitle}>🚗 Indemnités kilométriques</Text>

              <Text style={styles.label}>Type de véhicule</Text>
              <View style={styles.chips}>
                {Object.entries(VEHICULES).map(([k, v]) => (
                  <Chip key={k} label={v.label} active={typeVehicule === k} onPress={() => {
                    setTypeVehicule(k);
                    setPuissance(v.puissances[2]?.id ?? v.puissances[0].id);
                  }} />
                ))}
              </View>

              <Text style={[styles.label, { marginTop: 10 }]}>Puissance fiscale</Text>
              <View style={styles.chips}>
                {VEHICULES[typeVehicule].puissances.map((p) => (
                  <Chip key={p.id} label={p.label} active={puissance === p.id} onPress={() => setPuissance(p.id)} />
                ))}
              </View>

              <View style={styles.kmRow}>
                <View style={{ flex: 1 }}>
                  <Field
                    label="Km du trajet"
                    value={kmTrajet}
                    onChangeText={setKmTrajet}
                    placeholder="50"
                    keyboardType="decimal-pad"
                    unit="km"
                  />
                </View>
                <View style={{ flex: 1, marginLeft: 10 }}>
                  <Field
                    label="Km annuels estimés"
                    value={kmAnnuels}
                    onChangeText={setKmAnnuels}
                    placeholder="10000"
                    keyboardType="decimal-pad"
                    unit="km"
                  />
                </View>
              </View>

              <View style={styles.indemCard}>
                <Text style={styles.indemLabel}>Indemnité calculée</Text>
                <Text style={styles.indemAmount}>
                  {calculerIndemnite(
                    typeVehicule, puissance,
                    parseFloat(kmAnnuels) || 10000,
                    parseFloat(kmTrajet) || 0,
                  ).toFixed(2)} €
                </Text>
              </View>

              <Field
                label="Motif du déplacement"
                value={description}
                onChangeText={setDescription}
                placeholder="Visite du bien, travaux…"
              />
            </View>
          )}

          {/* ── Champs frais mixtes ── */}
          {categorie === 'frais_mixtes' && (
            <View style={styles.specialCard}>
              <Text style={styles.specialCardTitle}>⚖️ Dépense mixte pro/perso</Text>
              <Field
                label="Montant total"
                value={montant}
                onChangeText={setMontant}
                placeholder="0.00"
                keyboardType="decimal-pad"
                unit="€"
              />
              <Field
                label="Part professionnelle"
                value={pourcentagePro}
                onChangeText={setPourcentagePro}
                placeholder="50"
                keyboardType="decimal-pad"
                unit="%"
              />
              <View style={styles.indemCard}>
                <Text style={styles.indemLabel}>Montant déductible</Text>
                <Text style={styles.indemAmount}>
                  {(((parseFloat(montant) || 0) * (parseFloat(pourcentagePro) || 0)) / 100).toFixed(2)} €
                </Text>
              </View>
            </View>
          )}

          {/* ── Champs standard ── */}
          {categorie !== 'kilometrique' && (
            <>
              <Text style={styles.sectionLabel}>Détails</Text>

              <Field
                label="Date"
                value={date}
                onChangeText={setDate}
                placeholder="YYYY-MM-DD"
              />

              <Field
                label="Montant TTC"
                value={montant}
                onChangeText={setMontant}
                placeholder="0.00"
                keyboardType="decimal-pad"
                unit="€"
              />

              <Field
                label="Fournisseur / Prestataire"
                value={fournisseur}
                onChangeText={setFournisseur}
                placeholder="Nom du vendeur"
              />

              <Field
                label="Description"
                value={description}
                onChangeText={setDescription}
                placeholder="Nature de la dépense…"
                multiline
              />
            </>
          )}

          {/* Pour les non-kilometrique, date est déjà affichée */}
          {categorie === 'kilometrique' && (
            <Field
              label="Date"
              value={date}
              onChangeText={setDate}
              placeholder="YYYY-MM-DD"
            />
          )}

          {/* ── Save ── */}
          <TouchableOpacity
            style={[styles.saveBtn, saving && styles.saveBtnDisabled]}
            onPress={handleSave}
            disabled={saving}
          >
            {saving
              ? <ActivityIndicator color="#FFFFFF" />
              : <Text style={styles.saveBtnText}>Enregistrer la dépense</Text>
            }
          </TouchableOpacity>
        </ScrollView>
      </KeyboardAvoidingView>

      <CategoryPicker
        visible={showCategoryPicker}
        onSelect={(id) => { setCategorie(id); setSousCategorie(''); }}
        onClose={() => setShowCategoryPicker(false)}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8FAFC' },
  scroll: { padding: 16, paddingBottom: 48 },

  // Photo
  photoSection: { marginBottom: 20 },
  photoContainer: { borderRadius: 14, overflow: 'hidden', height: 200, position: 'relative' },
  photo: { width: '100%', height: '100%' },
  ocrOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.6)',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
  },
  ocrText: { color: '#FFFFFF', fontSize: 14, fontWeight: '600' },
  photoChange: {
    position: 'absolute',
    bottom: 10,
    right: 10,
    backgroundColor: 'rgba(0,0,0,0.55)',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  photoChangeText: { color: '#FFFFFF', fontSize: 13, fontWeight: '600' },
  photoPlaceholder: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    borderWidth: 2,
    borderColor: '#E5E7EB',
    borderStyle: 'dashed',
    padding: 28,
    alignItems: 'center',
  },
  photoPlaceholderIcon: { fontSize: 40, marginBottom: 10 },
  photoPlaceholderTitle: { fontSize: 16, fontWeight: '700', color: '#374151', marginBottom: 4 },
  photoPlaceholderSub: { fontSize: 13, color: '#9CA3AF', textAlign: 'center', marginBottom: 16 },
  photoButtons: { flexDirection: 'row', gap: 10 },
  photoBtn: { paddingHorizontal: 20, paddingVertical: 11, borderRadius: 10 },
  photoBtnText: { color: '#FFFFFF', fontSize: 14, fontWeight: '700' },

  // Sections
  sectionLabel: {
    fontSize: 13,
    fontWeight: '700',
    color: '#6B7280',
    letterSpacing: 0.5,
    textTransform: 'uppercase',
    marginTop: 20,
    marginBottom: 8,
  },

  // Bien chips
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 4 },
  chip: {
    borderWidth: 1.5,
    borderColor: '#E5E7EB',
    borderRadius: 20,
    paddingHorizontal: 14,
    paddingVertical: 7,
    backgroundColor: '#FFFFFF',
  },
  chipActive: { borderColor: '#4F46E5', backgroundColor: '#EEF2FF' },
  chipText: { fontSize: 13, color: '#6B7280', fontWeight: '500' },
  chipTextActive: { color: '#4F46E5', fontWeight: '700' },

  // Category button
  catBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderWidth: 1.5,
    borderColor: '#E5E7EB',
    borderRadius: 12,
    padding: 14,
    marginBottom: 4,
  },
  catBtnIcon: { fontSize: 22, marginRight: 10 },
  catBtnLabel: { flex: 1, fontSize: 15, fontWeight: '600', color: '#6B7280' },
  catBtnChevron: { fontSize: 22, color: '#D1D5DB' },

  // Special cards (km, mixtes)
  specialCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 14,
    marginTop: 12,
    marginBottom: 4,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  specialCardTitle: { fontSize: 15, fontWeight: '700', color: '#111827', marginBottom: 12 },

  kmRow: { flexDirection: 'row', marginTop: 4 },

  indemCard: {
    backgroundColor: '#EEF2FF',
    borderRadius: 10,
    padding: 12,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginVertical: 12,
  },
  indemLabel: { fontSize: 13, color: '#4F46E5', fontWeight: '500' },
  indemAmount: { fontSize: 20, fontWeight: '800', color: '#4F46E5' },

  // Fields
  fieldWrap: { marginBottom: 12 },
  label: { fontSize: 13, fontWeight: '600', color: '#374151', marginBottom: 6 },
  inputRow: { flexDirection: 'row', alignItems: 'center' },
  input: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 11,
    fontSize: 15,
    color: '#111827',
  },
  inputMulti: { height: 80, textAlignVertical: 'top' },
  unit: {
    fontSize: 14,
    fontWeight: '600',
    color: '#6B7280',
    marginLeft: 8,
    minWidth: 24,
  },

  hint: { fontSize: 13, color: '#EF4444', marginBottom: 8 },

  // Save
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
