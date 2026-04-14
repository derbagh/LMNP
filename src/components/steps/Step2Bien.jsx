import FormField from '../ui/FormField'
import EuroInput from '../ui/EuroInput'
import StepNav from '../ui/StepNav'

const TYPES_BIEN = [
  { value: 'appartement',  label: 'Appartement' },
  { value: 'maison',       label: 'Maison' },
  { value: 'studio',       label: 'Studio' },
  { value: 'chambre',      label: 'Chambre' },
  { value: 'autre',        label: 'Autre' },
]

const TYPES_LOCATION = [
  { value: 'meuble_classique',         label: 'Meublé classique' },
  { value: 'meuble_tourisme_classe',   label: 'Meublé de tourisme classé' },
  { value: 'chambre_hotes',            label: "Chambre d'hôtes" },
  { value: 'residence_services',       label: 'Résidence avec services (EHPAD, étudiant…)' },
]

const DPE_CLASSES = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'Non renseigné']

export default function Step2Bien({ formData, updateSection, onNext, onPrev }) {
  const data = formData.bien
  const set = (field) => (e) =>
    updateSection('bien', { [field]: e.target.value })
  const setVal = (field) => (val) =>
    updateSection('bien', { [field]: val })

  return (
    <div>
      <div className="mb-6">
        <h2 className="text-xl font-bold text-slate-900">Le bien loué</h2>
        <p className="mt-1 text-sm text-slate-500">
          Caractéristiques du bien mis en location meublée.
        </p>
      </div>

      <div className="space-y-6">
        {/* Localisation */}
        <div className="card">
          <h3 className="section-title">Localisation du bien</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <FormField label="Adresse du bien" htmlFor="bienAdresse" required>
              <input
                id="bienAdresse"
                type="text"
                value={data.adresse}
                onChange={set('adresse')}
                className="form-input"
                placeholder="5 avenue de la République"
              />
            </FormField>

            <div className="grid grid-cols-2 gap-2">
              <FormField label="Code postal" htmlFor="bienCP" required>
                <input
                  id="bienCP"
                  type="text"
                  inputMode="numeric"
                  maxLength={5}
                  value={data.codePostal}
                  onChange={set('codePostal')}
                  className="form-input"
                  placeholder="69001"
                />
              </FormField>
              <FormField label="Ville" htmlFor="bienVille" required>
                <input
                  id="bienVille"
                  type="text"
                  value={data.ville}
                  onChange={set('ville')}
                  className="form-input"
                  placeholder="Lyon"
                />
              </FormField>
            </div>
          </div>
        </div>

        {/* Caractéristiques */}
        <div className="card">
          <h3 className="section-title">Caractéristiques</h3>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <FormField label="Type de bien" htmlFor="typeBien" required>
              <select
                id="typeBien"
                value={data.typeBien}
                onChange={set('typeBien')}
                className="form-select"
              >
                {TYPES_BIEN.map(t => (
                  <option key={t.value} value={t.value}>{t.label}</option>
                ))}
              </select>
            </FormField>

            <FormField label="Type de location" htmlFor="typeLocation" required>
              <select
                id="typeLocation"
                value={data.typeLocation}
                onChange={set('typeLocation')}
                className="form-select"
              >
                {TYPES_LOCATION.map(t => (
                  <option key={t.value} value={t.value}>{t.label}</option>
                ))}
              </select>
            </FormField>

            <FormField
              label="Superficie (m²)"
              htmlFor="superficie"
            >
              <div className="relative">
                <input
                  id="superficie"
                  type="text"
                  inputMode="decimal"
                  value={data.superficie}
                  onChange={set('superficie')}
                  className="form-input pr-10"
                  placeholder="45"
                />
                <span className="pointer-events-none absolute inset-y-0 right-3 flex items-center text-slate-400 text-sm">
                  m²
                </span>
              </div>
            </FormField>

            <FormField label="Classe énergétique (DPE)" htmlFor="dpe">
              <select
                id="dpe"
                value={data.classeEnergetique}
                onChange={set('classeEnergetique')}
                className="form-select"
              >
                <option value="">— Sélectionner —</option>
                {DPE_CLASSES.map(c => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </FormField>
          </div>
        </div>

        {/* Acquisition */}
        <div className="card">
          <h3 className="section-title">Acquisition du bien</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <FormField
              label="Date d'acquisition"
              htmlFor="dateAcq"
              required
              helpText="Date de signature de l'acte authentique"
            >
              <input
                id="dateAcq"
                type="date"
                value={data.dateAcquisition}
                onChange={set('dateAcquisition')}
                className="form-input"
              />
            </FormField>

            <FormField
              label="Prix d'acquisition (€ HT)"
              htmlFor="prixAcq"
              required
              helpText="Prix de vente hors frais de notaire, hors mobilier"
            >
              <EuroInput
                id="prixAcq"
                value={data.prixAcquisition}
                onChange={setVal('prixAcquisition')}
                placeholder="150 000"
              />
            </FormField>

            <FormField
              label="Frais d'acquisition (€)"
              htmlFor="fraisAcq"
              helpText="Frais de notaire, d'agence, droits d'enregistrement"
            >
              <EuroInput
                id="fraisAcq"
                value={data.fraisAcquisition}
                onChange={setVal('fraisAcquisition')}
                placeholder="10 000"
              />
            </FormField>
          </div>

          <div className="mt-4 rounded-lg bg-blue-50 border border-blue-200 p-4 text-sm text-blue-800">
            Les frais d'acquisition peuvent être soit <strong>déduits immédiatement</strong> en charges,
            soit <strong>immobilisés</strong> et amortis sur 5 ans. Ce choix sera précisé à l'étape
            Immobilisations.
          </div>
        </div>
      </div>

      <StepNav onPrev={onPrev} onNext={onNext} />
    </div>
  )
}
