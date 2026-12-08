import { get } from "@vercel/blob";
import { createHash, createHmac } from "node:crypto";

// Each supported backend reads exactly one frozen public projection object. UNITERA is the
// intended read-only migration target; the legacy Blob transport remains an explicit rollback.
// No caller or environment setting can substitute an arbitrary network destination.
//
// Credential scope, stated plainly: the available store credential is a read-write Blob token
// (`vercel_blob_rw_…`). Vercel does not issue a read-only static Blob token, so this read carries
// more authority than it uses. The compensating control is that the store holds one sanitized
// public projection object and nothing else, the pathname is a constant, and the credential is
// only ever read from a server-side environment variable. Rotating it means replacing the
// deployment secret and the publisher's owner-only credential file together.
//
// The object is written by the permanent publisher (scripts/publish-genesis-observatory.py) with
// `--pathname observatory-v2.json --access private --allow-overwrite true --cache-control-max-age 0`.

/** The canonical object key. Frozen: never derived from a request, a header or configuration. */
export const PROJECTION_PATHNAME = "observatory-v2.json";

/** Same bound as the publisher's own payload cap, so a reader can never accept what a writer refuses. */
export const MAX_PROJECTION_BYTES = 1_000_000;

export type ProjectionStoreRead =
  | { ok: true; value: unknown; sha256: string }
  | { ok: false; reason: "MISSING" | "INVALID" | "INTERRUPTED" };

/**
 * A bare object key, never a URL, an absolute path, a traversal or an encoded form. The constant
 * above satisfies this, and the check makes the invariant explicit and testable rather than
 * implicit in how the constant happens to be written today.
 */
export function isBareObjectKey(pathname: string): boolean {
  if (pathname === "" || pathname.startsWith("/") || pathname.includes("//")) return false;
  if (pathname.includes("..") || pathname.includes("\\")) return false;
  if (/[:?#%]/.test(pathname)) return false;
  return /^[A-Za-z0-9][A-Za-z0-9._/-]*$/.test(pathname);
}

/** The shape this module needs from a storage read. The SDK's own result satisfies it. */
export type StoredObject = { statusCode: number; stream: ReadableStream<Uint8Array> | null; expectedSha256?: string };

/**
 * The transport is the only place the SDK is used, and it accepts no destination: the pathname it
 * receives is the frozen constant. Tests substitute it to exercise every failure path hermetically.
 */
export type ProjectionTransport = (pathname: string, token: string, signal?: AbortSignal) => Promise<StoredObject | null>;

const sdkTransport: ProjectionTransport = async (pathname, token) => {
  // useCache:false reads through to origin storage, so a replaced object is never masked by a
  // cached copy. The publisher also sets cache-control-max-age 0 on the object itself.
  const result = await get(pathname, { access: "private", useCache: false, token });
  return result ? { statusCode: result.statusCode, stream: result.stream } : null;
};

// Classification is by error name so the mapping is total and testable without the SDK's classes.
function classify(error: unknown): "MISSING" | "INVALID" | "INTERRUPTED" {
  const name = error && typeof error === "object" && "name" in error ? String((error as { name: unknown }).name) : "";
  switch (name) {
    case "BlobNotFoundError": return "MISSING";
    case "BlobAccessError":
    case "BlobStoreNotFoundError":
    case "BlobStoreSuspendedError":
    case "BlobContentTypeNotAllowedError":
    case "BlobPathnameMismatchError":
    case "BlobFileTooLargeError":
    case "BlobPreconditionFailedError": return "INVALID";
    default: return "INTERRUPTED";
  }
}

/**
 * Read the published projection. Returns only the parsed document or a classified reason; it never
 * surfaces provider text, the credential or the raw body, so a failure cannot leak either.
 */
export async function readPublishedProjection(
  transport: ProjectionTransport = sdkTransport,
  token: string | undefined = process.env.OBSERVATORY_V2_READ_TOKEN,
): Promise<ProjectionStoreRead> {
  if (!token) return { ok: false, reason: "MISSING" };
  if (!isBareObjectKey(PROJECTION_PATHNAME)) return { ok: false, reason: "INVALID" };
  const controller=new AbortController();
  const timer=setTimeout(()=>controller.abort(),4500);
  let onAbort:()=>void=()=>{};
  const deadline=new Promise<ProjectionStoreRead>(resolve=>{onAbort=()=>resolve({ok:false,reason:"INTERRUPTED"});controller.signal.addEventListener("abort",onAbort,{once:true});});
  try{return await Promise.race([readObject(transport,token,controller.signal),deadline]);}
  finally{clearTimeout(timer);controller.signal.removeEventListener("abort",onAbort);}
}
async function readObject(transport:ProjectionTransport,token:string,signal:AbortSignal):Promise<ProjectionStoreRead>{
  let stored: StoredObject | null;
  try {
    stored = await transport(PROJECTION_PATHNAME, token, signal);
  } catch (error) {
    return { ok: false, reason: classify(error) };
  }
  if(signal.aborted){void stored?.stream?.cancel().catch(()=>{});return {ok:false,reason:"INTERRUPTED"};}
  // Only a complete 200 carries a body. A 304, a redirect or any other status fails closed rather
  // than being followed to somewhere else.
  if (!stored || stored.statusCode !== 200 || !stored.stream) return { ok: false, reason: "MISSING" };
  const reader = stored.stream.getReader();
  const abort=()=>{void reader.cancel().catch(()=>{});};
  signal.addEventListener("abort",abort,{once:true});
  const decoder = new TextDecoder("utf-8", { fatal: true });
  let body = "", size = 0;
  const hash = createHash("sha256");
  try {
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      size += value.length;
      // The size is bounded on the stream, not read from object metadata: the published object
      // reports size 0, so a metadata-based bound would reject every valid payload.
      if (size > MAX_PROJECTION_BYTES) {
        await reader.cancel();
        return { ok: false, reason: "INVALID" };
      }
      hash.update(value);
      body += decoder.decode(value, { stream: true });
    }
    if(signal.aborted)return {ok:false,reason:"INTERRUPTED"};
    const sha256 = hash.digest("hex");
    if (stored.expectedSha256 !== undefined && stored.expectedSha256 !== sha256) {
      return { ok: false, reason: "INVALID" };
    }
    return { ok: true, value: JSON.parse(body + decoder.decode()), sha256 };
  } catch (error) {
    return { ok: false, reason: error instanceof SyntaxError || error instanceof TypeError ? "INVALID" : "INTERRUPTED" };
  } finally {
    signal.removeEventListener("abort",abort);
    reader.releaseLock();
  }
}


// The public gateway permits GET/HEAD of this one path only. Never accept a configurable
// URL or bucket; private storage and publisher credentials have no place in this consumer.
export const UNITERA_PROJECTION_URL = "https://blob.uniterasystems.com/iv-public-projection/observatory-v2.json";
const UNITERA_HOST = "blob.uniterasystems.com";
const UNITERA_PATH = "/iv-public-projection/observatory-v2.json";
const EMPTY_SHA256 = createHash("sha256").update("").digest("hex");
type ReaderEnvironment = Record<string, string | undefined>;
type ProjectionBackend = "UNITERA" | "VERCEL_BLOB" | "SNAPSHOT" | "INVALID";

export function configuredProjectionBackend(env: ReaderEnvironment = process.env): ProjectionBackend {
  const selected = env.OBSERVATORY_V2_STORAGE_BACKEND;
  if (selected === "UNITERA" || selected === "VERCEL_BLOB" || selected === "SNAPSHOT") return selected;
  if (selected !== undefined || env.OBSERVATORY_V2_S3_ACCESS_KEY_ID !== undefined ||
      env.OBSERVATORY_V2_S3_SECRET_ACCESS_KEY !== undefined) return "INVALID";
  // Preserve already deployed Blob consumers until an operator explicitly selects UNITERA.
  return env.OBSERVATORY_V2_READ_TOKEN ? "VERCEL_BLOB" : "SNAPSHOT";
}

function hmac(key: string | Buffer, value: string): Buffer {
  return createHmac("sha256", key).update(value).digest();
}

// AWS Signature V4, fixed region garage, service s3, path-style canonical URI.
// Only signs an empty-body GET; no generic signing or mutation API is exposed.
export function uniteraReadHeaders(accessKey: string, secretKey: string, now: Date): Record<string, string> {
  const date = now.toISOString().replace(/[-:]|\.\d{3}/g, "");
  const day = date.slice(0, 8);
  const scope = day + "/garage/s3/aws4_request";
  const signedHeaders = "host;x-amz-content-sha256;x-amz-date";
  const canonicalHeaders = "host:" + UNITERA_HOST + "\nx-amz-content-sha256:" + EMPTY_SHA256 +
    "\nx-amz-date:" + date + "\n";
  const canonicalRequest = ["GET", UNITERA_PATH, "", canonicalHeaders, signedHeaders, EMPTY_SHA256].join("\n");
  const stringToSign = ["AWS4-HMAC-SHA256", date, scope,
    createHash("sha256").update(canonicalRequest).digest("hex")].join("\n");
  const signingKey = hmac(hmac(hmac(hmac("AWS4" + secretKey, day), "garage"), "s3"), "aws4_request");
  const signature = hmac(signingKey, stringToSign).toString("hex");
  return {
    "x-amz-date": date,
    "x-amz-content-sha256": EMPTY_SHA256,
    authorization: "AWS4-HMAC-SHA256 Credential=" + accessKey + "/" + scope +
      ", SignedHeaders=" + signedHeaders + ", Signature=" + signature,
  };
}

function storageError(name: string): Error {
  const error = new Error("projection read failed");
  error.name = name;
  return error;
}

export async function readUniteraProjection(
  env: ReaderEnvironment = process.env,
  fetcher: typeof fetch = fetch,
  clock: () => Date = () => new Date(),
): Promise<ProjectionStoreRead> {
  const accessKey = env.OBSERVATORY_V2_S3_ACCESS_KEY_ID;
  const secretKey = env.OBSERVATORY_V2_S3_SECRET_ACCESS_KEY;
  if (!accessKey && !secretKey) return { ok: false, reason: "MISSING" };
  if (!accessKey || !secretKey || !/^[A-Za-z0-9_-]+$/.test(accessKey) ||
      /[\s\x00-\x1f\x7f]/.test(secretKey)) return { ok: false, reason: "INVALID" };
  const transport: ProjectionTransport = async (_pathname, _token, signal) => {
    const response = await fetcher(UNITERA_PROJECTION_URL, {
      method: "GET",
      headers: uniteraReadHeaders(accessKey, secretKey, clock()),
      cache: "no-store",
      redirect: "error",
      signal,
    });
    if (response.status !== 200 || !response.body) {
      void response.body?.cancel().catch(() => {});
      if (response.status === 404) return null;
      if (response.status === 401 || response.status === 403 ||
          (response.status >= 300 && response.status < 400) || response.status === 200) {
        throw storageError("BlobAccessError");
      }
      throw storageError("UniteraUnavailable");
    }
    const length = response.headers.get("content-length");
    if (length !== null && (!/^\d+$/.test(length) || Number(length) > MAX_PROJECTION_BYTES)) {
      void response.body.cancel().catch(() => {});
      throw storageError("BlobFileTooLargeError");
    }
    // The existing streaming reader enforces the actual byte bound and deadline even when
    // content-length is absent or inaccurate. Never accept partial or redirected reads.
    const expectedSha256 = response.headers.get("x-amz-meta-sha256");
    if (!expectedSha256 || !/^[a-f0-9]{64}$/.test(expectedSha256)) {
      void response.body.cancel().catch(() => {});
      throw storageError("BlobPreconditionFailedError");
    }
    return { statusCode: 200, stream: response.body, expectedSha256 };
  };
  return readPublishedProjection(transport, accessKey);
}
