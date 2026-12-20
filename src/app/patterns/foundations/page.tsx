import { DsaFoundationsClient } from "@/components/DsaFoundationsClient";
import { DSA_FOUNDATION_MODULES } from "@/lib/dsa-foundations";

export const dynamic = "force-dynamic";

export default async function DsaFoundationsPage({
  searchParams,
}: {
  searchParams: Promise<{ module?: string }>;
}) {
  const sp = await searchParams;
  return (
    <DsaFoundationsClient
      modules={DSA_FOUNDATION_MODULES}
      initialCode={sp.module}
    />
  );
}
