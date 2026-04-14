import FormField from '../ui/FormField'
import EuroInput from '../ui/EuroInput'
import StepNav from '../ui/StepNav'
import { parseNum, formatEur } from '../../utils/calculations'

export default function Step3Revenus({ formData, updateSection, onNext, onPrev }) {
  const data = formData.revenus
  const setVal = (field) => (val) =>
    updateSection('revenus', { [field]: val })

  const totalRevenus =
    parseNum(data.loyersEncaisses) +
    parseNum(data.chargesRecuperees) +
    parseNum(data.subventions) +
    parseNum(data.autresProduits)

  return (
    <div>
      <div className="mb-6">
        <h2 className="text-xl font-bold text-slate-900">Revenus locatifs</h2>
        <p className="mt-1 text-sm text-slate-500">
          Tous les encaissements liés à la location pendant l'exercice {formData.contribuable.exercice}.
        </p>
      </div>

      <div className="space-y-6">
        <div className="card">
          <h3 className="section-title">Produits d'exploitation</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <FormField
              label="Loyers encaissés (hors charges)"
              htmlFor="loyers"
              required
              helpText="Total des loyers nets reçus sur l'exercice"
            >
              <EuroInput
                id="loyers"
                value={data.loyersEncaisses}
                onChange={setVal('loyersEncaisses')}
                placeholder="12 000"
              />
            </FormField>

            <FormField
              label="Charges locatives récupérées"
              htmlFor="chargesRec"
              helpText="Provisions ou charges refacturées au locataire"
            >
              <EuroInput
                id="chargesRec"
                value={data.chargesRecuperees}
                onChange={setVal('chargesRecuperees')}
                placeholder="0"
              />
            </FormField>

            <FormField
              label="Subventions et aides (ANAH, etc.)"
              htmlFor="subventions"
              helpText="Aides perçues en lien avec le bien"
            >
              <EuroInput
                id="subventions"
                value={data.subventions}
                onChange={setVal('subventions')}
                placeholder="0"
              />
            </FormField>

            <FormField
              label="Autres produits"
              htmlFor="autresProduits"
              helpText="Indemnités d'assurance, produits exceptionnels…"
            >
              <EuroInput
                id="autresProduits"
                value={data.autresProduits}
                onChange={setVal('autresProduits')}
                placeholder="0"
              />
            </FormField>
          </div>
        </div>

        {/* Dépôts de garantie */}
        <div className="card">
          <h3 className="section-title">Dépôts de garantie</h3>
          <div className="max-w-sm">
            <FormField
              label="Dépôts de garantie encaissés (€)"
              htmlFor="depots"
              helpText="Montant encaissé (non comptabilisé en produit — inscription au passif du bilan)"
            >
              <EuroInput
                id="depots"
                value={data.depotsGarantieEncaisses}
                onChange={setVal('depotsGarantieEncaisses')}
                placeholder="0"
              />
            </FormField>
          </div>
          <p className="mt-3 text-xs text-slate-500">
            Les dépôts de garantie sont des dettes envers le locataire ; ils n'entrent pas dans le
            résultat imposable. Ils seront repris dans les éléments du bilan (étape 6).
          </p>
        </div>

        {/* Total */}
        {totalRevenus > 0 && (
          <div className="rounded-xl bg-blue-600 text-white p-5 flex items-center justify-between">
            <span className="font-semibold">Total des produits d'exploitation</span>
            <span className="text-xl font-bold">{formatEur(totalRevenus)}</span>
          </div>
        )}
      </div>

      <StepNav onPrev={onPrev} onNext={onNext} />
    </div>
  )
}
