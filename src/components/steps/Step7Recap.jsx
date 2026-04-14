import { computeResultat, calcAmortissement, parseNum, formatEur } from '../../utils/calculations'
import StepNav from '../ui/StepNav'

function Row({ label, value, bold, highlight, indent }) {
  return (
    <div
      className={`flex justify-between py-2 border-b border-slate-100 last:border-0 ${
        indent ? 'pl-4' : ''
      } ${bold ? 'font-semibold' : ''} ${highlight === 'pos' ? 'text-green-700' : highlight === 'neg' ? 'text-red-700' : ''}`}
    >
      <span className="text-sm">{label}</span>
      <span className="text-sm tabular-nums">{value}</span>
    </div>
  )
}

function SectionCard({ title, children, className = '' }) {
  return (
    <div className={`card ${className}`}>
      <h3 className="section-title">{title}</h3>
      {children}
    </div>
  )
}

function InfoGrid({ items }) {
  return (
    <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-2">
      {items.filter(Boolean).map(({ label, value }) => (
        <div key={label} className="flex flex-col">
          <dt className="text-xs text-slate-500">{label}</dt>
          <dd className="text-sm font-medium text-slate-800">{value || '—'}</dd>
        </div>
      ))}
    </dl>
  )
}

const REGIME_LABELS = {
  micro_bic: 'Micro-BIC',
  reel_simplifie: 'Réel simplifié',
  reel_normal: 'Réel normal',
}

const TYPE_BIEN_LABELS = {
  appartement: 'Appartement',
  maison: 'Maison',
  studio: 'Studio',
  chambre: 'Chambre',
  autre: 'Autre',
}

const TYPE_LOC_LABELS = {
  meuble_classique: 'Meublé classique',
  meuble_tourisme_classe: 'Meublé de tourisme classé',
  chambre_hotes: "Chambre d'hôtes",
  residence_services: 'Résidence avec services',
}

export default function Step7Recap({ formData, onPrev }) {
  const { contribuable, bien, revenus, charges, immobilisations, bilan } = formData
  const { totalRevenus, totalCharges, totalAmortissements, resultat } = computeResultat(formData)

  const exercice = parseInt(contribuable.exercice, 10)

  const handlePrint = () => window.print()

  const handleExportJSON = () => {
    const blob = new Blob([JSON.stringify(formData, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `LMNP_${contribuable.nom}_${contribuable.prenom}_${exercice}.json`
    a.click()
    URL.revokeObjectURL(url)
  }

  return (
    <div>
      {/* Print header — visible only when printing */}
      <div className="hidden print:block mb-6">
        <h1 className="text-2xl font-bold">Déclaration LMNP — Exercice {exercice}</h1>
        <p className="text-sm text-slate-500">
          {contribuable.prenom} {contribuable.nom} — SIRET : {contribuable.siret || 'N/A'}
        </p>
      </div>

      <div className="mb-6 no-print">
        <h2 className="text-xl font-bold text-slate-900">Récapitulatif</h2>
        <p className="mt-1 text-sm text-slate-500">
          Vérifiez toutes les informations avant de valider et d'envoyer à votre comptable.
        </p>
      </div>

      {/* Action buttons */}
      <div className="mb-6 flex flex-wrap gap-3 no-print">
        <button onClick={handlePrint} className="btn-primary">
          <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round"
              d="M6.72 13.829c-.24.03-.48.062-.72.096m.72-.096a42.415 42.415 0 0110.56 0m-10.56 0L6.75 19.5m.72-5.671c.528-.024 1.056-.048 1.58-.048c.396 0 .788.008 1.176.024M12 6.75V3m0 3.75a9 9 0 11-9 9" />
          </svg>
          Imprimer / PDF
        </button>
        <button onClick={handleExportJSON} className="btn-secondary">
          <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round"
              d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5M16.5 12L12 16.5m0 0L7.5 12m4.5 4.5V3" />
          </svg>
          Exporter (JSON)
        </button>
      </div>

      <div className="space-y-6">
        {/* Résultat fiscal — affiché en premier */}
        <div className={`rounded-xl p-6 text-white ${resultat >= 0 ? 'bg-green-700' : 'bg-red-700'}`}>
          <p className="text-sm font-medium opacity-90">
            Résultat fiscal {exercice} ({REGIME_LABELS[contribuable.regimeFiscal]})
          </p>
          <p className="mt-1 text-3xl font-bold">{formatEur(resultat)}</p>
          <p className="mt-2 text-xs opacity-75">
            {resultat >= 0
              ? 'Bénéfice imposable — à reporter en case 5NA/5OA de la déclaration 2042 C PRO'
              : 'Déficit reportable — à reporter en case 5NY/5OY (reportable sur bénéfices futurs)'}
          </p>
        </div>

        {/* Compte de résultat simplifié */}
        <SectionCard title={`Compte de résultat simplifié — Exercice ${exercice}`}>
          <div>
            <Row label="Loyers encaissés" value={formatEur(revenus.loyersEncaisses)} indent />
            <Row label="Charges récupérées" value={formatEur(revenus.chargesRecuperees)} indent />
            {parseNum(revenus.subventions) > 0 && (
              <Row label="Subventions / aides" value={formatEur(revenus.subventions)} indent />
            )}
            {parseNum(revenus.autresProduits) > 0 && (
              <Row label="Autres produits" value={formatEur(revenus.autresProduits)} indent />
            )}
            <Row label="Total produits" value={formatEur(totalRevenus)} bold />
          </div>

          <div className="mt-4">
            {[
              ["Intérêts d'emprunt", charges.interetsEmprunt],
              ['Frais bancaires', charges.fraisDossierBancaire],
              ['Assurance PNO', charges.assurancePNO],
              ['Assurance GLI', charges.assuranceLoyers],
              ['Taxe foncière', charges.taxeFonciere],
              ['CFE', charges.cfe],
              ['Charges copropriété', charges.chargesCopropriete],
              ['Frais de gestion', charges.fraisGestionLocative],
              ['Frais comptables', charges.fraisComptables],
              ['Entretien / réparations', charges.entretienReparations],
              ['Frais annonces', charges.fraisAnnonces],
              ['Frais divers', charges.fraisDivers],
            ]
              .filter(([, v]) => parseNum(v) > 0)
              .map(([label, v]) => (
                <Row key={label} label={label} value={formatEur(v)} indent />
              ))}
            <Row label="Total charges d'exploitation" value={formatEur(totalCharges)} bold />
          </div>

          <div className="mt-4">
            <Row label="Dotations aux amortissements" value={formatEur(totalAmortissements)} bold />
          </div>

          <div className="mt-4 pt-2 border-t-2 border-slate-300">
            <Row
              label="Résultat net"
              value={formatEur(resultat)}
              bold
              highlight={resultat >= 0 ? 'pos' : 'neg'}
            />
          </div>
        </SectionCard>

        {/* Tableau des amortissements */}
        <SectionCard title="Tableau des amortissements (2033-C)">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-200">
                  <th className="text-left py-2 text-xs font-semibold text-slate-500">Désignation</th>
                  <th className="text-right py-2 text-xs font-semibold text-slate-500">Valeur brute</th>
                  <th className="text-right py-2 text-xs font-semibold text-slate-500">Durée</th>
                  <th className="text-right py-2 text-xs font-semibold text-slate-500">Dotation {exercice}</th>
                </tr>
              </thead>
              <tbody>
                {immobilisations.construction.valeurBrute && (
                  <tr className="border-b border-slate-100">
                    <td className="py-2">Construction</td>
                    <td className="text-right tabular-nums">{formatEur(immobilisations.construction.valeurBrute)}</td>
                    <td className="text-right">{immobilisations.construction.duree} ans</td>
                    <td className="text-right tabular-nums font-medium text-blue-700">
                      {formatEur(calcAmortissement(
                        immobilisations.construction.valeurBrute,
                        immobilisations.construction.duree,
                        immobilisations.construction.dateAcquisition,
                        exercice,
                      ))}
                    </td>
                  </tr>
                )}
                {immobilisations.fraisAcquisitionImmobilises.valeurBrute && (
                  <tr className="border-b border-slate-100">
                    <td className="py-2">Frais d'acquisition</td>
                    <td className="text-right tabular-nums">{formatEur(immobilisations.fraisAcquisitionImmobilises.valeurBrute)}</td>
                    <td className="text-right">{immobilisations.fraisAcquisitionImmobilises.duree} ans</td>
                    <td className="text-right tabular-nums font-medium text-blue-700">
                      {formatEur(calcAmortissement(
                        immobilisations.fraisAcquisitionImmobilises.valeurBrute,
                        immobilisations.fraisAcquisitionImmobilises.duree,
                        immobilisations.construction.dateAcquisition,
                        exercice,
                      ))}
                    </td>
                  </tr>
                )}
                {immobilisations.mobilier.map((item, i) => (
                  <tr key={`mob-${i}`} className="border-b border-slate-100">
                    <td className="py-2">{item.description || `Mobilier ${i + 1}`}</td>
                    <td className="text-right tabular-nums">{formatEur(item.valeurBrute)}</td>
                    <td className="text-right">{item.duree} ans</td>
                    <td className="text-right tabular-nums font-medium text-blue-700">
                      {formatEur(calcAmortissement(item.valeurBrute, item.duree, item.dateAcquisition, exercice))}
                    </td>
                  </tr>
                ))}
                {immobilisations.travaux.map((item, i) => (
                  <tr key={`trav-${i}`} className="border-b border-slate-100">
                    <td className="py-2">{item.description || `Travaux ${i + 1}`}</td>
                    <td className="text-right tabular-nums">{formatEur(item.valeurBrute)}</td>
                    <td className="text-right">{item.duree} ans</td>
                    <td className="text-right tabular-nums font-medium text-blue-700">
                      {formatEur(calcAmortissement(item.valeurBrute, item.duree, item.dateAcquisition, exercice))}
                    </td>
                  </tr>
                ))}
                <tr className="font-semibold">
                  <td className="py-2" colSpan={3}>Total dotations</td>
                  <td className="text-right tabular-nums text-blue-700">{formatEur(totalAmortissements)}</td>
                </tr>
              </tbody>
            </table>
          </div>
        </SectionCard>

        {/* Informations contribuable */}
        <SectionCard title="Informations du loueur">
          <InfoGrid
            items={[
              { label: 'Nom / Prénom', value: `${contribuable.nom} ${contribuable.prenom}` },
              { label: 'Adresse', value: `${contribuable.adresse}, ${contribuable.codePostal} ${contribuable.ville}` },
              { label: 'E-mail', value: contribuable.email },
              { label: 'Téléphone', value: contribuable.telephone },
              { label: 'SIRET', value: contribuable.siret },
              { label: 'Régime fiscal', value: REGIME_LABELS[contribuable.regimeFiscal] },
              { label: 'Exercice', value: contribuable.exercice },
            ]}
          />
        </SectionCard>

        {/* Informations bien */}
        <SectionCard title="Le bien loué">
          <InfoGrid
            items={[
              { label: 'Adresse', value: `${bien.adresse}, ${bien.codePostal} ${bien.ville}` },
              { label: 'Type de bien', value: TYPE_BIEN_LABELS[bien.typeBien] },
              { label: 'Type de location', value: TYPE_LOC_LABELS[bien.typeLocation] },
              { label: 'Superficie', value: bien.superficie ? `${bien.superficie} m²` : undefined },
              { label: "Date d'acquisition", value: bien.dateAcquisition },
              { label: "Prix d'acquisition", value: bien.prixAcquisition ? formatEur(bien.prixAcquisition) : undefined },
              { label: "Frais d'acquisition", value: bien.fraisAcquisition ? formatEur(bien.fraisAcquisition) : undefined },
            ]}
          />
        </SectionCard>

        {/* Bilan simplifié */}
        <SectionCard title={`Bilan simplifié au 31/12/${exercice} (2033-A)`}>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            <div>
              <p className="text-xs font-semibold uppercase text-slate-500 mb-2">ACTIF</p>
              <Row label="Construction (valeur brute)" value={formatEur(immobilisations.construction.valeurBrute)} />
              {immobilisations.mobilier.length > 0 && (
                <Row
                  label="Mobilier (valeur brute)"
                  value={formatEur(immobilisations.mobilier.reduce((s, m) => s + parseNum(m.valeurBrute), 0))}
                />
              )}
              {immobilisations.travaux.length > 0 && (
                <Row
                  label="Travaux (valeur brute)"
                  value={formatEur(immobilisations.travaux.reduce((s, t) => s + parseNum(t.valeurBrute), 0))}
                />
              )}
              <Row label="Créances locataires" value={formatEur(bilan.creancesLocataires)} />
              <Row label="Trésorerie (31/12)" value={formatEur(bilan.tresorerieFin)} />
            </div>
            <div>
              <p className="text-xs font-semibold uppercase text-slate-500 mb-2">PASSIF</p>
              <Row label="Capital / apport" value={formatEur(bilan.capitalInitial)} />
              <Row label="Report à nouveau" value={formatEur(bilan.reportANouveau)} />
              <Row label="Résultat de l'exercice" value={formatEur(resultat)} highlight={resultat >= 0 ? 'pos' : 'neg'} />
              <Row label="Emprunt (restant dû)" value={formatEur(bilan.emprunts.capitalRestantDu)} />
              <Row label="Dettes fournisseurs" value={formatEur(bilan.dettesFournisseurs)} />
              <Row label="Dépôts de garantie locataires" value={formatEur(bilan.depotsGarantieLoc)} />
            </div>
          </div>
        </SectionCard>

        {/* Message de transmission */}
        <div className="rounded-xl bg-green-50 border border-green-200 p-5 text-sm text-green-800">
          <p className="font-semibold mb-1">Prochaine étape</p>
          <p>
            Merci d'avoir renseigné toutes les informations. Vous pouvez imprimer ce récapitulatif
            ou l'exporter en JSON et le transmettre à votre expert-comptable pour établissement de
            la liasse LMNP (formulaires 2031 + 2033).
          </p>
        </div>
      </div>

      <StepNav onPrev={onPrev} onNext={() => {}} isLast />
    </div>
  )
}
