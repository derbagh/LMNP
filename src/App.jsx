import { useState } from 'react'
import Stepper from './components/Stepper'
import Step1Contribuable from './components/steps/Step1Contribuable'
import Step2Bien from './components/steps/Step2Bien'
import Step3Revenus from './components/steps/Step3Revenus'
import Step4Charges from './components/steps/Step4Charges'
import Step5Immobilisations from './components/steps/Step5Immobilisations'
import Step6Bilan from './components/steps/Step6Bilan'
import Step7Recap from './components/steps/Step7Recap'

const STEPS = [
  { id: 1, title: 'Loueur',          description: 'Informations personnelles' },
  { id: 2, title: 'Bien',            description: 'Le bien loué' },
  { id: 3, title: 'Revenus',         description: 'Revenus locatifs' },
  { id: 4, title: 'Charges',         description: "Charges d'exploitation" },
  { id: 5, title: 'Immobilisations', description: 'Actifs & amortissements' },
  { id: 6, title: 'Bilan',           description: 'Éléments du bilan' },
  { id: 7, title: 'Récapitulatif',   description: 'Synthèse & envoi' },
]

const currentYear = new Date().getFullYear()

export const initialFormData = {
  contribuable: {
    nom: '',
    prenom: '',
    adresse: '',
    codePostal: '',
    ville: '',
    email: '',
    telephone: '',
    siret: '',
    regimeFiscal: 'reel_simplifie',
    exercice: String(currentYear - 1),
  },
  bien: {
    adresse: '',
    codePostal: '',
    ville: '',
    typeBien: 'appartement',
    typeLocation: 'meuble_classique',
    classeEnergetique: '',
    dateAcquisition: '',
    prixAcquisition: '',
    fraisAcquisition: '',
    superficie: '',
  },
  revenus: {
    loyersEncaisses: '',
    chargesRecuperees: '',
    subventions: '',
    autresProduits: '',
    depotsGarantieEncaisses: '',
  },
  charges: {
    interetsEmprunt: '',
    fraisDossierBancaire: '',
    assurancePNO: '',
    assuranceLoyers: '',
    taxeFonciere: '',
    cfe: '',
    chargesCopropriete: '',
    fraisGestionLocative: '',
    fraisComptables: '',
    entretienReparations: '',
    fraisAnnonces: '',
    fraisDivers: '',
  },
  immobilisations: {
    construction: {
      valeurBrute: '',
      dateAcquisition: '',
      duree: '30',
    },
    mobilier: [],
    travaux: [],
    fraisAcquisitionImmobilises: {
      valeurBrute: '',
      duree: '5',
    },
  },
  bilan: {
    tresorerieDebut: '',
    tresorerieFin: '',
    creancesLocataires: '',
    capitalInitial: '',
    reportANouveau: '',
    emprunts: {
      etablissement: '',
      capitalEmprunte: '',
      capitalRestantDu: '',
    },
    dettesFournisseurs: '',
    depotsGarantieLoc: '',
  },
}

export default function App() {
  const [currentStep, setCurrentStep] = useState(1)
  const [formData, setFormData] = useState(initialFormData)

  const updateSection = (section, data) => {
    setFormData(prev => ({ ...prev, [section]: { ...prev[section], ...data } }))
  }

  const goNext = () => setCurrentStep(s => Math.min(s + 1, STEPS.length))
  const goPrev = () => setCurrentStep(s => Math.max(s - 1, 1))
  const goToStep = (n) => setCurrentStep(n)

  const stepProps = { formData, updateSection, onNext: goNext, onPrev: goPrev }

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Header */}
      <header className="bg-white border-b border-slate-200 shadow-sm no-print">
        <div className="max-w-5xl mx-auto px-4 py-4 flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-600 text-white font-bold text-sm">
            L
          </div>
          <div>
            <h1 className="text-lg font-bold text-slate-900 leading-tight">
              Déclaration LMNP
            </h1>
            <p className="text-xs text-slate-500">
              Saisie des informations — Régime réel simplifié
            </p>
          </div>
        </div>
      </header>

      <div className="max-w-5xl mx-auto px-4 py-8">
        {/* Stepper */}
        <div className="no-print">
          <Stepper steps={STEPS} currentStep={currentStep} onGoTo={goToStep} />
        </div>

        {/* Step content */}
        <div className="mt-8">
          {currentStep === 1 && <Step1Contribuable {...stepProps} />}
          {currentStep === 2 && <Step2Bien {...stepProps} />}
          {currentStep === 3 && <Step3Revenus {...stepProps} />}
          {currentStep === 4 && <Step4Charges {...stepProps} />}
          {currentStep === 5 && <Step5Immobilisations {...stepProps} />}
          {currentStep === 6 && <Step6Bilan {...stepProps} />}
          {currentStep === 7 && <Step7Recap {...stepProps} />}
        </div>
      </div>
    </div>
  )
}
