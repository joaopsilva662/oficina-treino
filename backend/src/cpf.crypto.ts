import { createCipheriv, createDecipheriv, randomBytes } from "node:crypto";

const algorithm = "aes-256-gcm";
const ivLength = 12;
const tagLength = 16;

function getCpfKey() {
  const key = process.env.CPF_ENCRYPTION_KEY;
  if (!key || !/^[a-f\d]{64}$/i.test(key)) {
    throw new Error(
      "CPF_ENCRYPTION_KEY deve conter 64 caracteres hexadecimais.",
    );
  }

  return Buffer.from(key, "hex");
}

export function criptografarCpf(cpf: string) {
  const iv = randomBytes(ivLength);
  const cipher = createCipheriv(algorithm, getCpfKey(), iv, {
    authTagLength: tagLength,
  });
  const ciphertext = Buffer.concat([
    cipher.update(cpf, "utf8"),
    cipher.final(),
  ]);
  const tag = cipher.getAuthTag();

  return [iv, tag, ciphertext].map((part) => part.toString("base64")).join(":");
}

export function descriptografarCpf(value: string) {
  const parts = value.split(":");
  if (parts.length !== 3) {
    throw new Error("Formato de CPF criptografado inválido.");
  }

  const [iv, tag, ciphertext] = parts.map((part) =>
    Buffer.from(part, "base64"),
  );
  if (iv.length !== ivLength || tag.length !== tagLength) {
    throw new Error("Formato de CPF criptografado inválido.");
  }

  const decipher = createDecipheriv(algorithm, getCpfKey(), iv, {
    authTagLength: tagLength,
  });
  decipher.setAuthTag(tag);
  return Buffer.concat([
    decipher.update(ciphertext),
    decipher.final(),
  ]).toString("utf8");
}
