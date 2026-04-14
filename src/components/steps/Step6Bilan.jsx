import FormField from '../ui/FormField'
import EuroInput from '../ui/EuroInput'
import StepNav from '../ui/StepNav'

export default function Step6Bilan({ formData, updateSection, onNext, onPrev }) {
  const data = formData.bilan
  const setVal = (field) => (val) =>
    updateSection('bilan', { [field]: val })
  const setEmprunts = (field) => (valOrEvent) => {
    const val = typeof valOrEvent === 'string' ? valOrEvent : valOrEvent.target.value
    updateSection('bilan', {
      emprunts: { ...data.emprunts, [field]: val },
    })
  }

  return (
    <div>
      <div className="mb-6">
        <h2 className="text-xl font-bold text-slate-900">Éléments du bilan</h2>
        <p className="mt-1 text-sm text-slate-500">
          Ces données permettent d'établir le bilan simplifié (annexe 2033-A) au 31/12/{formData.contribuable.exercice}.
        </p>
      </div>

      <div className="space-y-6">
        {/* Actif circulant */}
        <div className="card">
          <h3 className="section-title">Actif circulant</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <FormField
              label="Trésorerie au 01/01 (début d'exercice)"
              htmlFor="tresoDebut"
              helpText="Solde du compte bancaire dédié à l'activité au 1er janvier"
            >
              <EuroInput
                id="tresoDebut"
                value={data.tresorerieDebut}
                onChange={setVal('tresorerieDebut')}
                placeholder="0"
              />
            </FormField>

            <FormField
              label="Trésorerie au 31/12 (fin d'exercice)"
              htmlFor="tresoFin"
              helpText="Solde du compte bancaire au 31 décembre"
            >
              <EuroInput
                id="tresoFin"
                value={data.tresorerieFin}
                onChange={setVal('tresorerieFin')}
                placeholder="0"
              />
            </FormField>

            <FormField
              label="Créances locataires au 31/12"
              htmlFor="creances"
              helpText="Loyers dus mais non encore encaissés à la clôture"
            >
              <EuroInput
                id="creances"
                value={data.creancesLocataires}
                onChange={setVal('creancesLocataires')}
                placeholder="0"
              />
            </FormField>
          </div>
        </div>

        {/* Capitaux propres */}
        <div className="card">
          <h3 className="section-title">Capitaux propres</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <FormField
              label="Capital / apport initial"
              htmlFor="capitalInitial"
              helpText="Montant apporté lors du démarrage de l'activité"
            >
              <EuroInput
                id="capitalInitial"
                value={data.capitalInitial}
                onChange={setVal('capitalInitial')}
                placeholder="0"
              />
            </FormField>

            <FormField
              label="Report à nouveau"
              htmlFor="reportANouveau"
              helpText="Résultat cumulé des exercices antérieurs (négatif si déficit)"
            >
              <EuroInput
                id="reportANouveau"
                value={data.reportANouveau}
                onChange={setVal('reportANouveau')}
                placeholder="0"
              />
            </FormField>
          </div>
        </div>

        {/* Emprunts */}
        <div className="card">
          <h3 className="section-title">Emprunts bancaires</h3>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <FormField label="Établissement prêteur" htmlFor="banque">
              <input
                id="banque"
                type="text"
                value={data.emprunts.etablissement}
                onChange={setEmprunts('etablissement')}
                className="form-input"
                placeholder="Crédit Agricole"
              />
            </FormField>

            <FormField
              label="Capital emprunté initial"
              htmlFor="capEmprunte"
              helpText="Montant du prêt à l'origine"
            >
              <EuroInput
                id="capEmprunte"
                value={data.emprunts.capitalEmprunte}
                onChange={setEmprunts('capitalEmprunte')}
                placeholder="0"
              />
            </FormField>

            <FormField
              label="Capital restant dû au 31/12"
              htmlFor="capRestant"
              helpText="Solde du prêt à la clôture de l'exercice"
            >
              <EuroInput
                id="capRestant"
                value={data.emprunts.capitalRestantDu}
                onChange={setEmprunts('capitalRestantDu')}
                placeholder="0"
              />
            </FormField>
          </div>
        </div>

        {/* Autres dettes */}
        <div className="card">
          <h3 className="section-title">Autres dettes</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <FormField
              label="Dettes fournisseurs au 31/12"
              htmlFor="detteFourn"
              helpText="Factures reçues mais non encore réglées"
            >
              <EuroInput
                id="detteFourn"
                value={data.dettesFournisseurs}
                onChange={setVal('dettesFournisseurs')}
                placeholder="0"
              />
            </FormField>

            <FormField
              label="Dépôts de garantie locataires au 31/12"
              htmlFor="depotsLoc"
              helpText="Sommes retenues pour le compte des locataires (passif)"
            >
              <EuroInput
                id="depotsLoc"
                value={data.depotsGarantieLoc}
                onChange={setVal('depotsGarantieLoc')}
                placeholder="0"
              />
            </FormField>
          </div>
        </div>
      </div>

      <StepNav onPrev={onPrev} onNext={onNext} nextLabel="Voir le récapitulatif" />
    </div>
  )
}
