export async function handler(event) {
  if (event.httpMethod !== "POST") {
    return { statusCode: 405, body: JSON.stringify({ error: "Method not allowed" }) };
  }

  try {
    const apiKey = process.env.OPENAI_API_KEY;

    if (!apiKey) {
      return {
        statusCode: 500,
        body: JSON.stringify({ error: "OPENAI_API_KEY manquante dans Netlify." })
      };
    }

    const body = JSON.parse(event.body || "{}");

    const prompt = `
Tu es DiploMail, un expert en communication professionnelle diplomatique.

Objectif :
Transformer un message brut en réponses professionnelles prêtes à envoyer.

Règles :
- Préserver l'intention réelle.
- Supprimer l'agressivité, les accusations et le passif-agressif.
- Adapter au contexte professionnel.
- Être clair, naturel et utilisable en entreprise.
- Répondre dans la langue demandée.
- Retourner uniquement un JSON valide.

Paramètres :
Langue : ${body.language}
Format : ${body.format}
Audience : ${body.audience}
Objectif : ${body.intent}
Style : ${body.tone}
Niveau de diplomatie : ${body.diplomacy}/100

Message brut :
${body.message}

JSON attendu :
{
  "emotion": "émotion détectée",
  "intentDetected": "intention détectée",
  "riskBefore": 0,
  "riskAfter": 0,
  "sensitivePhrases": ["..."],
  "advice": "...",
  "rewrites": [
    {"label":"Professionnel","text":"..."},
    {"label":"Assertif","text":"..."},
    {"label":"Bienveillant","text":"..."},
    {"label":"Très diplomatique","text":"..."}
  ]
}`;

    const openai = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`
      },
      body: JSON.stringify({
        model: "gpt-4o-mini",
        temperature: 0.35,
        messages: [
          { role: "system", content: "Tu réponds uniquement en JSON strictement valide, sans markdown." },
          { role: "user", content: prompt }
        ]
      })
    });

    if (!openai.ok) {
      const err = await openai.text();
      return { statusCode: 500, body: JSON.stringify({ error: err }) };
    }

    const data = await openai.json();
    const content = data.choices?.[0]?.message?.content || "{}";
    const cleaned = content
      .replace(/^```json\s*/i, "")
      .replace(/^```\s*/i, "")
      .replace(/```$/i, "")
      .trim();

    return {
      statusCode: 200,
      body: JSON.stringify(JSON.parse(cleaned))
    };
  } catch (error) {
    return {
      statusCode: 500,
      body: JSON.stringify({ error: error.message || "Erreur serveur" })
    };
  }
}
