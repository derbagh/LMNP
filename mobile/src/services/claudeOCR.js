import * as FileSystem from 'expo-file-system';

const ANTHROPIC_API_URL = 'https://api.anthropic.com/v1/messages';
const MODEL = 'claude-opus-4-5';

const SYSTEM_PROMPT = `Tu es un assistant spécialisé dans l'analyse de justificatifs de dépenses pour la comptabilité LMNP (Loueur en Meublé Non Professionnel) en France.
Tu dois extraire les informations d'un justificatif (facture, ticket de caisse, relevé…) et répondre UNIQUEMENT avec un objet JSON valide, sans aucun texte supplémentaire.`;

const USER_PROMPT = `Analyse ce justificatif et extrais les informations suivantes :
- date : date de la transaction au format YYYY-MM-DD (null si indéterminable)
- montant : montant total TTC en euros, nombre décimal sans symbole (null si indéterminable)
- fournisseur : nom du vendeur ou prestataire (null si indéterminable)
- description : description courte de la nature de la dépense, en 5 mots max (null si indéterminable)
- tva : montant de la TVA si lisible, sinon null

Réponds uniquement avec ce JSON :
{"date": "...", "montant": ..., "fournisseur": "...", "description": "...", "tva": ...}`;

export async function extractExpenseFromPhoto(imageUri, apiKey) {
  if (!apiKey) throw new Error('Clé API Anthropic non configurée');

  const base64 = await FileSystem.readAsStringAsync(imageUri, {
    encoding: FileSystem.EncodingType.Base64,
  });

  const mediaType = imageUri.toLowerCase().endsWith('.png') ? 'image/png' : 'image/jpeg';

  const body = {
    model: MODEL,
    max_tokens: 512,
    system: SYSTEM_PROMPT,
    messages: [
      {
        role: 'user',
        content: [
          {
            type: 'image',
            source: { type: 'base64', media_type: mediaType, data: base64 },
          },
          { type: 'text', text: USER_PROMPT },
        ],
      },
    ],
  };

  const response = await fetch(ANTHROPIC_API_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': apiKey,
      'anthropic-version': '2023-06-01',
    },
    body: JSON.stringify(body),
  });

  if (!response.ok) {
    const err = await response.json().catch(() => ({}));
    throw new Error(err?.error?.message ?? `Erreur API (${response.status})`);
  }

  const data = await response.json();
  const text = data.content?.[0]?.text ?? '{}';

  try {
    return JSON.parse(text);
  } catch {
    return { date: null, montant: null, fournisseur: null, description: null, tva: null };
  }
}
