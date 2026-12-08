/** HMAC hash functions allowed by RFC 6238, named as Web Crypto expects. */
export type TotpAlgorithm = "SHA-1" | "SHA-256" | "SHA-512";

/** How the text in the secret field is turned into key bytes. */
export type SecretFormat = "base32" | "hex" | "utf8";

/** Key bytes backed by a plain ArrayBuffer, as Web Crypto requires. */
export type Bytes = Uint8Array<ArrayBuffer>;

export type Result<T> = { ok: true; data: T } | { ok: false; error: string };

export interface TotpParams {
  key: Bytes;
  digits: number;
  /** Time step in seconds. */
  period: number;
  algorithm: TotpAlgorithm;
  /** Unix time in milliseconds. */
  timestampMs: number;
}

export interface TotpCode {
  code: string;
  /** Number of whole periods since the Unix epoch. */
  counter: number;
  /** Start of the time window, Unix milliseconds (inclusive). */
  validFrom: number;
  /** End of the time window, Unix milliseconds (exclusive). */
  validUntil: number;
}

export interface OtpauthParams {
  /** Base32 secret, upper case, without spaces or padding. */
  secret: string;
  issuer: string;
  account: string;
  digits: number;
  period: number;
  algorithm: TotpAlgorithm;
}
