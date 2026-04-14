/** Parse a French-style number string ("1 234,56" or "1234.56") to a float. */
export function parseNum(str) {
  if (!str && str !== 0) return 0
  const cleaned = String(str).replace(/\s/g, '').replace(',', '.')
  const n = parseFloat(cleaned)
  return isNaN(n) ? 0 : n
}

/** Format a number as French currency string. */
export function formatEur(value) {
  const n = parseNum(value)
  return new Intl.NumberFormat('fr-FR', {
    style: 'currency',
    currency: 'EUR',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(n)
}

/**
 * Calculate the annual depreciation for an asset in a given fiscal year.
 * Uses prorata temporis (monthly, simplified).
 */
export function calcAmortissement(valeurBrute, dureeAns, dateAcquisition, exercice) {
  const val = parseNum(valeurBrute)
  const duree = parseNum(dureeAns)
  if (!val || !duree || !dateAcquisition) return 0

  const annuite = val / duree
  const acqDate = new Date(dateAcquisition)
  const acqYear = acqDate.getFullYear()

  if (acqYear > exercice) return 0
  if (acqYear < exercice) {
    // Check if fully amortised
    const yearsElapsed = exercice - acqYear
    if (yearsElapsed >= duree) return 0
    return annuite
  }
  // Acquisition year: prorate by remaining months (including acquisition month)
  const moisRestants = 12 - acqDate.getMonth() // getMonth() is 0-based → Jan=0, so months left incl. acq month = 12 - month
  return (annuite * moisRestants) / 12
}

/** Sum all amortissements for an exercice from the immobilisations section. */
export function calcTotalAmortissements(immobilisations, exercice) {
  const year = parseInt(exercice, 10)
  let total = 0

  // Construction
  const c = immobilisations.construction
  total += calcAmortissement(c.valeurBrute, c.duree, c.dateAcquisition, year)

  // Mobilier
  for (const item of immobilisations.mobilier) {
    total += calcAmortissement(item.valeurBrute, item.duree, item.dateAcquisition, year)
  }

  // Travaux
  for (const item of immobilisations.travaux) {
    total += calcAmortissement(item.valeurBrute, item.duree, item.dateAcquisition, year)
  }

  // Frais d'acquisition immobilisés
  const fa = immobilisations.fraisAcquisitionImmobilises
  total += calcAmortissement(fa.valeurBrute, fa.duree, immobilisations.construction.dateAcquisition, year)

  return total
}

/** Compute the full P&L summary. */
export function computeResultat(formData) {
  const { revenus, charges, immobilisations, contribuable } = formData
  const exercice = parseInt(contribuable.exercice, 10)

  const totalRevenus =
    parseNum(revenus.loyersEncaisses) +
    parseNum(revenus.chargesRecuperees) +
    parseNum(revenus.subventions) +
    parseNum(revenus.autresProduits)

  const totalCharges =
    parseNum(charges.interetsEmprunt) +
    parseNum(charges.fraisDossierBancaire) +
    parseNum(charges.assurancePNO) +
    parseNum(charges.assuranceLoyers) +
    parseNum(charges.taxeFonciere) +
    parseNum(charges.cfe) +
    parseNum(charges.chargesCopropriete) +
    parseNum(charges.fraisGestionLocative) +
    parseNum(charges.fraisComptables) +
    parseNum(charges.entretienReparations) +
    parseNum(charges.fraisAnnonces) +
    parseNum(charges.fraisDivers)

  const totalAmortissements = calcTotalAmortissements(immobilisations, exercice)

  const resultat = totalRevenus - totalCharges - totalAmortissements

  return {
    totalRevenus,
    totalCharges,
    totalAmortissements,
    resultat,
  }
}
