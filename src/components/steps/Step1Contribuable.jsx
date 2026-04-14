import FormField from '../ui/FormField'
import StepNav from '../ui/StepNav'

const REGIMES = [
  { value: 'micro_bic',        label: 'Micro-BIC' },
  { value: 'reel_simplifie',   label: 'Réel simplifié (2031 + 2033)' },
  { value: 'reel_normal',      label: 'Réel normal (2031 + 2050 à 2059)' },
]

export default function Step1Contribuable({ formData, updateSection, onNext, onPrev }) {
  const data = formData.contribuable
  const set = (field) => (e) =>
    updateSection('contribuable', { [field]: e.target.value })

  const currentYear = new Date().getFullYear()
  const years = Array.from({ length: 5 }, (_, i) => currentYear - 1 - i)

  return (
    <div>
      <div className="mb-6">
        <h2 className="text-xl font-bold text-slate-900">Informations du loueur</h2>
        <p className="mt-1 text-sm text-slate-500">
          Ces informations servent à identifier le contribuable et à choisir le régime fiscal applicable.
        </p>
      </div>

      <div className="space-y-6">
        {/* Identité */}
        <div className="card">
          <h3 className="section-title">Identité</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <FormField label="Nom" htmlFor="nom" required>
              <input
                id="nom"
                type="text"
                value={data.nom}
                onChange={set('nom')}
                className="form-input"
                placeholder="DUPONT"
                autoFocus
              />
            </FormField>

            <FormField label="Prénom" htmlFor="prenom" required>
              <input
                id="prenom"
                type="text"
                value={data.prenom}
                onChange={set('prenom')}
                className="form-input"
                placeholder="Jean"
              />
            </FormField>

            <FormField label="Adresse" htmlFor="adresse" required>
              <input
                id="adresse"
                type="text"
                value={data.adresse}
                onChange={set('adresse')}
                className="form-input"
                placeholder="12 rue de la Paix"
              />
            </FormField>

            <div className="grid grid-cols-2 gap-2">
              <FormField label="Code postal" htmlFor="codePostal" required>
                <input
                  id="codePostal"
                  type="text"
                  inputMode="numeric"
                  maxLength={5}
                  value={data.codePostal}
                  onChange={set('codePostal')}
                  className="form-input"
                  placeholder="75001"
                />
              </FormField>
              <FormField label="Ville" htmlFor="ville" required>
                <input
                  id="ville"
                  type="text"
                  value={data.ville}
                  onChange={set('ville')}
                  className="form-input"
                  placeholder="Paris"
                />
              </FormField>
            </div>

            <FormField label="E-mail" htmlFor="email">
              <input
                id="email"
                type="email"
                value={data.email}
                onChange={set('email')}
                className="form-input"
                placeholder="jean.dupont@example.com"
              />
            </FormField>

            <FormField label="Téléphone" htmlFor="telephone">
              <input
                id="telephone"
                type="tel"
                value={data.telephone}
                onChange={set('telephone')}
                className="form-input"
                placeholder="06 00 00 00 00"
              />
            </FormField>
          </div>
        </div>

        {/* Informations fiscales */}
        <div className="card">
          <h3 className="section-title">Informations fiscales</h3>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <FormField
              label="Numéro SIRET"
              htmlFor="siret"
              helpText="14 chiffres — obligatoire si immatriculation au RCS"
            >
              <input
                id="siret"
                type="text"
                inputMode="numeric"
                maxLength={17}
                value={data.siret}
                onChange={set('siret')}
                className="form-input"
                placeholder="123 456 789 00012"
              />
            </FormField>

            <FormField label="Régime fiscal" htmlFor="regimeFiscal" required>
              <select
                id="regimeFiscal"
                value={data.regimeFiscal}
                onChange={set('regimeFiscal')}
                className="form-select"
              >
                {REGIMES.map(r => (
                  <option key={r.value} value={r.value}>{r.label}</option>
                ))}
              </select>
            </FormField>

            <FormField label="Exercice fiscal" htmlFor="exercice" required>
              <select
                id="exercice"
                value={data.exercice}
                onChange={set('exercice')}
                className="form-select"
              >
                {years.map(y => (
                  <option key={y} value={y}>{y}</option>
                ))}
              </select>
            </FormField>
          </div>

          {data.regimeFiscal === 'micro_bic' && (
            <div className="mt-4 rounded-lg bg-amber-50 border border-amber-200 p-4 text-sm text-amber-800">
              <strong>Micro-BIC :</strong> l'abattement forfaitaire est de 50 % des recettes brutes
              (71 % pour les meublés de tourisme classés). Seule la saisie des revenus est nécessaire.
              Les étapes charges, immobilisations et bilan ne sont pas requises dans ce régime.
            </div>
          )}
        </div>
      </div>

      <StepNav onPrev={onPrev} onNext={onNext} isFirst />
    </div>
  )
}
