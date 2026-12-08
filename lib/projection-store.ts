import { get } from "@vercel/blob";

// The public site reads exactly one object from exactly one store. This module is the only place
// the project touches object storage, and it exposes no destination parameter at all: the object
// key is the frozen constant below, and the store is resolved from the credential by the official
// SDK, whose origin is fixed. There is therefore no arbitrary URL, no request-derived destination,
// no caller-supplied hostname and no caller-supplied path to validate away — they cannot be
// expressed. That is why this replaced the previous generic remote-URL read instead of guarding it.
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
  | { ok: true; value: unknown }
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
export type StoredObject = { statusCode: number; stream: ReadableStream<Uint8Array> | null };

/**
 * The transport is the only place the SDK is used, and it accepts no destination: the pathname it
 * receives is the frozen constant. Tests substitute it to exercise every failure path hermetically.
 */
export type ProjectionTransport = (pathname: string, token: string) => Promise<StoredObject | null>;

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
    stored = await transport(PROJECTION_PATHNAME, token);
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
      body += decoder.decode(value, { stream: true });
    }
    if(signal.aborted)return {ok:false,reason:"INTERRUPTED"};
    return { ok: true, value: JSON.parse(body + decoder.decode()) };
  } catch (error) {
    return { ok: false, reason: error instanceof SyntaxError || error instanceof TypeError ? "INVALID" : "INTERRUPTED" };
  } finally {
    signal.removeEventListener("abort",abort);
    reader.releaseLock();
  }
}
