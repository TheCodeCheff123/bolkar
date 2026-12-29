// Stands in for Sarvam so the flow can be tested without a key or credits.
// Every reply is fake. Run it, then start the app with:
//   SARVAM_BASE_URL=http://localhost:4010 SARVAM_API_KEY=test npm run dev
import http from "node:http";

const RATE = 8000;
function beep(seconds = 0.6) {
  const n = RATE * seconds;
  const b = Buffer.alloc(44 + n * 2);
  b.write("RIFF", 0); b.writeUInt32LE(36 + n * 2, 4); b.write("WAVEfmt ", 8); b.writeUInt32LE(16, 16);
  b.writeUInt16LE(1, 20); b.writeUInt16LE(1, 22); b.writeUInt32LE(RATE, 24); b.writeUInt32LE(RATE * 2, 28);
  b.writeUInt16LE(2, 32); b.writeUInt16LE(16, 34); b.write("data", 36); b.writeUInt32LE(n * 2, 40);
  for (let i = 0; i < n; i++) b.writeInt16LE(Math.sin((i / RATE) * 2 * Math.PI * 440) * 6000, 44 + i * 2);
  return b.toString("base64");
}

const said = [
  ["[mock] बस नहीं आती", "The bus often does not come."],
  ["[mock] बहुत दूर है", "It is far."],
  ["[mock] बारिश में रास्ता बंद हो जाता है", "The road floods when it rains, so she stays home."],
];
let turn = 0;

http.createServer(async (req, res) => {
  const chunks = [];
  for await (const c of req) chunks.push(c);
  const raw = Buffer.concat(chunks);
  const send = (o, s = 200) => { res.writeHead(s, { "content-type": "application/json" }); res.end(JSON.stringify(o)); };
  if (!req.headers["api-subscription-key"]) return send({ error: "no key" }, 403);
  if (req.url === "/speech-to-text") {
    const text = raw.toString("latin1");
    const english = /name="mode"\r\n\r\ntranslate/.test(text);
    const pair = said[Math.floor(turn++ / 2) % said.length];
    return send({ request_id: "m", language_code: "hi-IN", transcript: pair[english ? 1 : 0] });
  }
  const body = JSON.parse(raw.toString());
  if (req.url === "/translate") return send({ request_id: "m", source_language_code: "en-IN", translated_text: `[${body.target_language_code}] ${body.input}` });
  if (req.url === "/text-to-speech") return send({ request_id: "m", audios: [beep()] });
  if (req.url === "/v2/systemone") return send({ model: body.model, usage: {}, answers: { vague: { type: "noul", noul: body.state.answer.length < 30 ? 0.9 : 0.1 } } });
  if (req.url === "/v2/chat/completions") {
    // The follow-up is asked for as plain text, the summary as JSON.
    if (!body.response_format) return send({ choices: [{ message: { content: "What makes that hard for you?" } }] });
    const input = JSON.parse(body.messages[1].content);
    const reply = { headline: "[mock] Getting to school is the main problem.", themes: [{ label: "Transport", summary: "[mock] The journey is hard.", numbers: input.answers.slice(0, -1).map((a) => a.number) }] };
    return send({ choices: [{ message: { content: JSON.stringify(reply) } }] });
  }
  send({ error: "unknown path" }, 404);
}).listen(4010, "127.0.0.1", () => console.log("Mock Sarvam on http://localhost:4010"));
