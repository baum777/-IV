import type { Metadata } from "next";
import { NarrativeLanding } from "@/components/public/narrative";
export const metadata: Metadata = { alternates: { canonical: "/" } };
export default function Page(){return <NarrativeLanding/>;}
