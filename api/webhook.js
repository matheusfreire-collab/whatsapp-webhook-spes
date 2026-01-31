import crypto from "crypto";
import { VercelRequest, VercelResponse } from "@vercel/node";

const VERIFY_TOKEN = process.env.VERIFY_TOKEN!;
const APP_SECRET = process.env.APP_SECRET!;

// 🔐 Verifica se o POST realmente veio da Meta
function verifySignature(req: VercelRequest, rawBody: Buffer) {
  const signature = req.headers["x-hub-signature-256"] as string;
  if (!signature) return false;

  const expectedSignature =
    "sha256=" +
    crypto
      .createHmac("sha256", APP_SECRET)
      .update(rawBody)
      .digest("hex");

  return signature === expectedSignature;
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  // ✅ Verificação inicial da Meta (GET)
  if (req.method === "GET") {
    const mode = req.query["hub.mode"];
    const token = req.query["hub.verify_token"];
    const challenge = req.query["hub.challenge"];

    if (mode === "subscribe" && token === VERIFY_TOKEN) {
      return res.status(200).send(challenge);
    }
    return res.sendStatus(403);
  }

  // ✅ Recebimento de eventos (POST)
  if (req.method === "POST") {
    const rawBody = Buffer.from(JSON.stringify(req.body));

    if (!verifySignature(req, rawBody)) {
      console.log("❌ Assinatura inválida");
      return res.sendStatus(403);
    }

    console.log("✅ Webhook legítimo da Meta");
    console.log(JSON.stringify(req.body, null, 2));

    // Aqui você depois pode tratar mensagens, status, etc.

    return res.sendStatus(200);
  }

  return res.sendStatus(405);
}
