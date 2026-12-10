import type { PublicReading } from "@/lib/public-v2";

const reasons = {
 MISSING: "No public projection was found.",
 INVALID: "The public projection did not pass validation.",
 STALE: "The last public projection is outside its freshness window.",
 INTERRUPTED: "The public projection could not be retrieved."
} as const;

export function projectionReason(reading: PublicReading|null): string {
 if (!reading) return "No verified reading is available in this page. In a JavaScript-enabled browser, the source is refreshed automatically.";
 return reading.mode === "UNAVAILABLE" ? reasons[reading.reason] : reading.mode === "SNAPSHOT" ? "Historical publication; not current activity." : "Validated public projection.";
}
export function projectionLabel(reading: PublicReading|null): string {
 if (!reading) return "NOT VERIFIED";
 return reading.mode === "SNAPSHOT" ? "HISTORICAL SNAPSHOT" : reading.mode === "CONNECTED" ? "CONNECTED" : "UNAVAILABLE";
}
export function domainLabel(status: string): string {
 return status === "CHECKING" ? "NOT VERIFIED" : status;
}
export function evidenceTime(value: string|null|undefined): string {
 if (!value) return "Observation time unavailable";
 const date = new Date(value);
 if (!Number.isFinite(date.getTime())) return "Observation time unavailable";
 const local = new Intl.DateTimeFormat("en-GB",{timeZone:"Europe/Paris",year:"numeric",month:"short",day:"2-digit",hour:"2-digit",minute:"2-digit",second:"2-digit",hourCycle:"h23",timeZoneName:"short"}).format(date);
 return local + " · " + date.toISOString().replace("T"," ").replace(/\.\d{3}Z$/," UTC");
}
