import FormField from '../ui/FormField'
import EuroInput from '../ui/EuroInput'
import StepNav from '../ui/StepNav'
import { parseNum, formatEur } from '../../utils/calculations'

const CHARGE_FIELDS = [
  {
    group: 'Charges financières',
    fields: [
      {
        key: 'interetsEmprunt',
        label: "Intérêts d'emprunt",
        help: "Intérêts du crédit immobilier (hors assurance)",
      },
      {
        key: 'fraisDossierBancaire',
        label: 'Frais de dossier bancaire / garantie',
        help: 'Frais de montage du crédit, caution Crédit Logement…',
      },
    ],
  },
  {
    group: 'Assurances',
    fields: [
      {
        key: 'assurancePNO',
        label: 'Assurance propriétaire non-occupant (PNO)',
        help: '',
      },
      {
        key: 'assuranceLoyers',
        label: 'Assurance loyers impayés (GLI)',
        help: '',
      },
    ],
  },
  {
    group: 'Impôts et taxes',
    fields: [
      {
        key: 'taxeFonciere',
        label: 'Taxe foncière (hors ordures ménagères)',
        help: 'La part ordures ménagères est récupérable sur le locataire',
      },
      {
        key: 'cfe',
        label: 'Cotisation Foncière des Entreprises (CFE)',
        help: '',
      },
    ],
  },
  {
    group: 'Charges de gestion et copropriété',
    fields: [
      {
        key: 'chargesCopropriete',
        label: 'Charges de copropriété non récupérables',
        help: "Part des charges non refacturables au locataire",
      },
      {
        key: 'fraisGestionLocative',
        label: 'Honoraires de gestion locative',
        help: 'Agence immobilière ou mandataire',
      },
      {
        key: 'fraisComptables',
        label: 'Frais comptables et juridiques',
        help: 'Expert-comptable, avocat, CGA…',
      },
    ],
  },
  {
    group: 'Entretien et autres',
    fields: [
      {
        key: 'entretienReparations',
        label: 'Entretien, réparations et petits travaux',
        help: "Travaux d'entretien courant (< seuil d'immobilisation)",
      },
      {
        key: 'fraisAnnonces',
        label: "Frais de publicité et d'annonces",
        help: 'Leboncoin, Airbnb, Booking…',
      },
      {
        key: 'fraisDivers',
        label: 'Frais divers',
        help: 'Papeterie, frais de déplacement, fournitures…',
      },
    ],
  },
]

export default function Step4Charges({ formData, updateSection, onNext, onPrev }) {
  const data = formData.charges
  const setVal = (field) => (val) =>
    updateSection('charges', { [field]: val })

  const totalCharges = Object.values(data).reduce((sum, v) => sum + parseNum(v), 0)

  return (
    <div>
      <div className="mb-6">
        <h2 className="text-xl font-bold text-slate-900">Charges d'exploitation</h2>
        <p className="mt-1 text-sm text-slate-500">
          Dépenses déductibles de l'exercice {formData.contribuable.exercice}.
          Ne saisissez ici que les charges de l'exercice (hors amortissements).
        </p>
      </div>

      <div className="space-y-6">
        {CHARGE_FIELDS.map(({ group, fields }) => (
          <div key={group} className="card">
            <h3 className="section-title">{group}</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {fields.map(({ key, label, help }) => (
                <FormField key={key} label={label} htmlFor={key} helpText={help}>
                  <EuroInput
                    id={key}
                    value={data[key]}
                    onChange={setVal(key)}
                    placeholder="0"
                  />
                </FormField>
              ))}
            </div>
          </div>
        ))}

        {/* Total */}
        {totalCharges > 0 && (
          <div className="rounded-xl bg-slate-700 text-white p-5 flex items-center justify-between">
            <span className="font-semibold">Total des charges (hors amortissements)</span>
            <span className="text-xl font-bold">{formatEur(totalCharges)}</span>
          </div>
        )}

        <div className="rounded-lg bg-slate-50 border border-slate-200 p-4 text-sm text-slate-600">
          Les <strong>amortissements</strong> (construction, mobilier, travaux) seront saisis à
          l'étape suivante. Ils constituent une charge déductible spécifique au régime réel.
        </div>
      </div>

      <StepNav onPrev={onPrev} onNext={onNext} />
    </div>
  )
}
