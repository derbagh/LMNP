import { useId } from 'react'
import FormField from '../ui/FormField'
import EuroInput from '../ui/EuroInput'
import StepNav from '../ui/StepNav'
import { calcAmortissement, formatEur } from '../../utils/calculations'

const DUREES_CONSTRUCTION = [
  { value: '20', label: '20 ans' },
  { value: '25', label: '25 ans' },
  { value: '30', label: '30 ans' },
  { value: '40', label: '40 ans' },
  { value: '50', label: '50 ans' },
]

const DUREES_MOBILIER = [
  { value: '5',  label: '5 ans' },
  { value: '7',  label: '7 ans' },
  { value: '10', label: '10 ans' },
]

const DUREES_TRAVAUX = [
  { value: '5',  label: '5 ans' },
  { value: '10', label: '10 ans' },
  { value: '15', label: '15 ans' },
  { value: '20', label: '20 ans' },
]

function ImmobilisationRow({ item, onChange, onRemove, durees, label }) {
  const uid = useId()
  const exercice = parseInt(item._exercice || new Date().getFullYear() - 1, 10)
  const annuite = calcAmortissement(item.valeurBrute, item.duree, item.dateAcquisition, exercice)

  return (
    <div className="rounded-lg border border-slate-200 p-4 bg-slate-50 relative">
      <button
        type="button"
        onClick={onRemove}
        className="absolute top-3 right-3 btn-danger"
        aria-label="Supprimer"
      >
        Supprimer
      </button>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pr-24">
        {label && (
          <FormField label="Description" htmlFor={`${uid}-desc`}>
            <input
              id={`${uid}-desc`}
              type="text"
              value={item.description || ''}
              onChange={e => onChange({ ...item, description: e.target.value })}
              className="form-input"
              placeholder={label}
            />
          </FormField>
        )}

        <FormField label="Valeur brute (€ HT)" htmlFor={`${uid}-val`} required>
          <EuroInput
            id={`${uid}-val`}
            value={item.valeurBrute}
            onChange={v => onChange({ ...item, valeurBrute: v })}
            placeholder="0"
          />
        </FormField>

        <FormField label="Date d'acquisition / mise en service" htmlFor={`${uid}-date`} required>
          <input
            id={`${uid}-date`}
            type="date"
            value={item.dateAcquisition}
            onChange={e => onChange({ ...item, dateAcquisition: e.target.value })}
            className="form-input"
          />
        </FormField>

        <FormField label="Durée d'amortissement" htmlFor={`${uid}-duree`} required>
          <select
            id={`${uid}-duree`}
            value={item.duree}
            onChange={e => onChange({ ...item, duree: e.target.value })}
            className="form-select"
          >
            {durees.map(d => (
              <option key={d.value} value={d.value}>{d.label}</option>
            ))}
          </select>
        </FormField>
      </div>

      {annuite > 0 && (
        <p className="mt-2 text-xs text-blue-700 font-medium">
          Dotation {item._exercice} : {formatEur(annuite)}
        </p>
      )}
    </div>
  )
}

export default function Step5Immobilisations({ formData, updateSection, onNext, onPrev }) {
  const immo = formData.immobilisations
  const exercice = parseInt(formData.contribuable.exercice, 10)
  const dateAcqBien = formData.bien.dateAcquisition

  const setConstruction = (field) => (valOrEvent) => {
    const val = typeof valOrEvent === 'string' ? valOrEvent : valOrEvent.target.value
    updateSection('immobilisations', {
      construction: { ...immo.construction, [field]: val },
    })
  }

  const setFraisAcq = (field) => (valOrEvent) => {
    const val = typeof valOrEvent === 'string' ? valOrEvent : valOrEvent.target.value
    updateSection('immobilisations', {
      fraisAcquisitionImmobilises: { ...immo.fraisAcquisitionImmobilises, [field]: val },
    })
  }

  // Helpers for dynamic lists
  const addMobilier = () => {
    updateSection('immobilisations', {
      mobilier: [
        ...immo.mobilier,
        { description: '', valeurBrute: '', dateAcquisition: dateAcqBien || '', duree: '10', _exercice: exercice },
      ],
    })
  }

  const updateMobilier = (index, item) => {
    const next = immo.mobilier.map((m, i) => (i === index ? item : m))
    updateSection('immobilisations', { mobilier: next })
  }

  const removeMobilier = (index) => {
    updateSection('immobilisations', {
      mobilier: immo.mobilier.filter((_, i) => i !== index),
    })
  }

  const addTravaux = () => {
    updateSection('immobilisations', {
      travaux: [
        ...immo.travaux,
        { description: '', valeurBrute: '', dateAcquisition: '', duree: '10', _exercice: exercice },
      ],
    })
  }

  const updateTravaux = (index, item) => {
    const next = immo.travaux.map((t, i) => (i === index ? item : t))
    updateSection('immobilisations', { travaux: next })
  }

  const removeTravaux = (index) => {
    updateSection('immobilisations', {
      travaux: immo.travaux.filter((_, i) => i !== index),
    })
  }

  const dotConstruction = calcAmortissement(
    immo.construction.valeurBrute,
    immo.construction.duree,
    immo.construction.dateAcquisition,
    exercice,
  )
  const dotFraisAcq = calcAmortissement(
    immo.fraisAcquisitionImmobilises.valeurBrute,
    immo.fraisAcquisitionImmobilises.duree,
    immo.construction.dateAcquisition,
    exercice,
  )

  return (
    <div>
      <div className="mb-6">
        <h2 className="text-xl font-bold text-slate-900">Immobilisations & amortissements</h2>
        <p className="mt-1 text-sm text-slate-500">
          Tableau des actifs immobilisés et calcul des dotations aux amortissements de l'exercice{' '}
          {exercice}. Seule la <strong>valeur du terrain</strong> ne s'amortit pas.
        </p>
      </div>

      <div className="space-y-6">
        {/* Construction */}
        <div className="card">
          <h3 className="section-title">Bien immobilier (construction)</h3>
          <p className="text-xs text-slate-500 mb-4">
            Saisir la valeur de la <strong>construction seule</strong>, hors terrain (terrain = environ 15–20 % du prix total selon localisation).
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <FormField label="Valeur brute de la construction (€ HT)" htmlFor="constVal" required>
              <EuroInput
                id="constVal"
                value={immo.construction.valeurBrute}
                onChange={setConstruction('valeurBrute')}
                placeholder="120 000"
              />
            </FormField>

            <FormField label="Date d'acquisition" htmlFor="constDate" required>
              <input
                id="constDate"
                type="date"
                value={immo.construction.dateAcquisition}
                onChange={setConstruction('dateAcquisition')}
                className="form-input"
              />
            </FormField>

            <FormField label="Durée d'amortissement" htmlFor="constDuree" required>
              <select
                id="constDuree"
                value={immo.construction.duree}
                onChange={setConstruction('duree')}
                className="form-select"
              >
                {DUREES_CONSTRUCTION.map(d => (
                  <option key={d.value} value={d.value}>{d.label}</option>
                ))}
              </select>
            </FormField>
          </div>
          {dotConstruction > 0 && (
            <div className="mt-4 rounded-lg bg-blue-50 border border-blue-200 p-3 text-sm text-blue-800">
              Dotation {exercice} : <strong>{formatEur(dotConstruction)}</strong>
            </div>
          )}
        </div>

        {/* Frais d'acquisition immobilisés */}
        <div className="card">
          <h3 className="section-title">Frais d'acquisition immobilisés (optionnel)</h3>
          <p className="text-xs text-slate-500 mb-4">
            Si vous avez choisi d'immobiliser les frais d'acquisition (notaire, agence), indiquez
            leur montant. Durée d'amortissement usuelle : 5 ans.
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <FormField label="Montant des frais immobilisés (€)" htmlFor="fraisImmoVal">
              <EuroInput
                id="fraisImmoVal"
                value={immo.fraisAcquisitionImmobilises.valeurBrute}
                onChange={(v) => setFraisAcq('valeurBrute')(v)}
                placeholder="0"
              />
            </FormField>
            <FormField label="Durée d'amortissement" htmlFor="fraisImmoDuree">
              <select
                id="fraisImmoDuree"
                value={immo.fraisAcquisitionImmobilises.duree}
                onChange={setFraisAcq('duree')}
                className="form-select"
              >
                <option value="5">5 ans</option>
                <option value="3">3 ans</option>
              </select>
            </FormField>
          </div>
          {dotFraisAcq > 0 && (
            <div className="mt-4 rounded-lg bg-blue-50 border border-blue-200 p-3 text-sm text-blue-800">
              Dotation {exercice} : <strong>{formatEur(dotFraisAcq)}</strong>
            </div>
          )}
        </div>

        {/* Mobilier */}
        <div className="card">
          <h3 className="section-title">Mobilier et équipements</h3>
          <p className="text-xs text-slate-500 mb-4">
            Saisir chaque poste de mobilier (literie, électroménager, meubles…). Durée usuelle : 5 à 10 ans.
          </p>
          <div className="space-y-3">
            {immo.mobilier.map((item, i) => (
              <ImmobilisationRow
                key={i}
                item={{ ...item, _exercice: exercice }}
                durees={DUREES_MOBILIER}
                label="Ex : Literie, TV, Canapé…"
                onChange={(updated) => updateMobilier(i, updated)}
                onRemove={() => removeMobilier(i)}
              />
            ))}
          </div>
          <button type="button" onClick={addMobilier} className="btn-ghost mt-3">
            <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
            </svg>
            Ajouter un poste mobilier
          </button>
        </div>

        {/* Travaux */}
        <div className="card">
          <h3 className="section-title">Travaux et aménagements</h3>
          <p className="text-xs text-slate-500 mb-4">
            Travaux d'amélioration, d'agrandissement ou de reconstruction à immobiliser (montant
            significatif et nature durable). Les travaux courants d'entretien restent en charges
            (étape 4).
          </p>
          <div className="space-y-3">
            {immo.travaux.map((item, i) => (
              <ImmobilisationRow
                key={i}
                item={{ ...item, _exercice: exercice }}
                durees={DUREES_TRAVAUX}
                label="Ex : Rénovation cuisine, Installation climatisation…"
                onChange={(updated) => updateTravaux(i, updated)}
                onRemove={() => removeTravaux(i)}
              />
            ))}
          </div>
          <button type="button" onClick={addTravaux} className="btn-ghost mt-3">
            <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
            </svg>
            Ajouter des travaux
          </button>
        </div>
      </div>

      <StepNav onPrev={onPrev} onNext={onNext} />
    </div>
  )
}
