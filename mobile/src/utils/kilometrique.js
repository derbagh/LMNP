// Barème kilométrique 2024 – Arrêté du 13 mars 2024
// Voiture: tranches ≤5 000 km, 5 001–20 000 km, >20 000 km

const BAREME_VOITURE = {
  '3cv': { t1: 0.529, t2a: 0.316, t2b: 1065, t3: 0.370, s1: 5000, s2: 20000 },
  '4cv': { t1: 0.606, t2a: 0.340, t2b: 1330, t3: 0.407, s1: 5000, s2: 20000 },
  '5cv': { t1: 0.636, t2a: 0.357, t2b: 1395, t3: 0.427, s1: 5000, s2: 20000 },
  '6cv': { t1: 0.665, t2a: 0.374, t2b: 1457, t3: 0.447, s1: 5000, s2: 20000 },
  '7cv': { t1: 0.697, t2a: 0.394, t2b: 1515, t3: 0.470, s1: 5000, s2: 20000 },
};

// Moto >50 cm³: tranches ≤3 000 km, 3 001–6 000 km, >6 000 km
const BAREME_MOTO = {
  '1-2cv': { t1: 0.395, t2a: 0.099, t2b: 891,  t3: 0.248, s1: 3000, s2: 6000 },
  '3-5cv': { t1: 0.468, t2a: 0.082, t2b: 1158, t3: 0.275, s1: 3000, s2: 6000 },
  '6cv+':  { t1: 0.606, t2a: 0.079, t2b: 1583, t3: 0.343, s1: 3000, s2: 6000 },
};

export const VEHICULES = {
  voiture: {
    label: 'Voiture',
    puissances: [
      { id: '3cv', label: '3 CV et moins' },
      { id: '4cv', label: '4 CV' },
      { id: '5cv', label: '5 CV' },
      { id: '6cv', label: '6 CV' },
      { id: '7cv', label: '7 CV et plus' },
    ],
    bareme: BAREME_VOITURE,
  },
  moto: {
    label: 'Moto (>50 cm³)',
    puissances: [
      { id: '1-2cv', label: '1 ou 2 CV' },
      { id: '3-5cv', label: '3, 4 ou 5 CV' },
      { id: '6cv+', label: '6 CV et plus' },
    ],
    bareme: BAREME_MOTO,
  },
};

/**
 * Calcule l'indemnité kilométrique pour un trajet.
 * kmAnnuels: total km professionnels sur l'année (pour déterminer la tranche)
 * kmTrajet: km du trajet à comptabiliser
 */
export function calculerIndemnite(typeVehicule, puissance, kmAnnuels, kmTrajet) {
  const vehicule = VEHICULES[typeVehicule];
  if (!vehicule) return 0;

  const taux = vehicule.bareme[puissance];
  if (!taux) return 0;

  const { t1, t2a, t2b, t3, s1, s2 } = taux;

  let tauxUnitaire;
  if (kmAnnuels <= s1) {
    tauxUnitaire = t1;
  } else if (kmAnnuels <= s2) {
    // taux moyen de la tranche intermédiaire
    tauxUnitaire = t2a + t2b / kmAnnuels;
  } else {
    tauxUnitaire = t3;
  }

  return Math.round(kmTrajet * tauxUnitaire * 100) / 100;
}

export function getTauxUnitaire(typeVehicule, puissance, kmAnnuels) {
  const vehicule = VEHICULES[typeVehicule];
  if (!vehicule) return 0;
  const taux = vehicule.bareme[puissance];
  if (!taux) return 0;
  const { t1, t2a, t2b, t3, s1, s2 } = taux;
  if (kmAnnuels <= s1) return t1;
  if (kmAnnuels <= s2) return t2a + t2b / kmAnnuels;
  return t3;
}
