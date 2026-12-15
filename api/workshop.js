import { createDecipheriv, scrypt } from "node:crypto";
import { promisify } from "node:util";
import { readFileSync } from "node:fs";
import path from "node:path";

const { salt, keys, files } = JSON.parse(readFileSync(path.join(process.cwd(), "api", "_participants.json"), "utf8"));

function decrypt(key, encoded) {
  const data = Buffer.from(encoded, "base64");
  const cipher = createDecipheriv("aes-256-gcm", key, data.subarray(0, 12));
  cipher.setAuthTag(data.subarray(-16));
  return Buffer.concat([cipher.update(data.subarray(12, -16)), cipher.final()]);
}

export default async function handler(req, res) {
  res.setHeader("Cache-Control", "private, no-store");
  if (req.method !== "POST") return res.status(405).end();
  const { code, file } = req.body || {};
  if (typeof code !== "string" || !code.trim() || code.length > 128) return res.status(403).end();
  const derived = await promisify(scrypt)(code.trim().toLowerCase(), salt, 32);
  // Each workshop code unlocks a separate encrypted copy of the package key.
  for (const wrapped of keys) {
    let key;
    try { key = decrypt(derived, wrapped); } catch { continue; }
    if (file === undefined) return res.status(200).json({ ok: true });
    if (!Number.isInteger(file) || !Object.hasOwn(files, file)) return res.status(400).end();
    res.setHeader("Content-Type", "application/zip");
    res.setHeader("Content-Disposition", 'attachment; filename="participant-tool-' + file + '.zip"');
    return res.status(200).send(decrypt(key, files[file]));
  }
  return res.status(403).end();
}
