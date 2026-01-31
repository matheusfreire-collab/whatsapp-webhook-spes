export default function handler(req, res) {
  const VERIFY_TOKEN = "spes_whatsapp_webhook_9f3aK2LmP8qR7xT";

  if (req.method === "GET") {
    const mode = req.query["hub.mode"];
    const token = req.query["hub.verify_token"];
    const challenge = req.query["hub.challenge"];

    if (mode && token === VERIFY_TOKEN) {
      return res.status(200).send(challenge);
    } else {
      return res.status(403).send("Forbidden");
    }
  }

  if (req.method === "POST") {
    const body = req.body;

    const message =
      body?.entry?.[0]?.changes?.[0]?.value?.messages?.[0];

    if (message) {
      console.log("Mensagem recebida:", message.text?.body);
    }

    return res.status(200).send("EVENT_RECEIVED");
  }

  res.status(404).end();
}
