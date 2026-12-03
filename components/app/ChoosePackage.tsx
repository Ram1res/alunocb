"use client";

import { useState, useTransition } from "react";
import { choosePackageAction } from "@/app/actions/student";
import { Button } from "@/components/ui/Button";

export function ChoosePackage({ slug, packageId, chosen, name }: { slug: string; packageId: string; chosen: boolean; name: string }) {
  const [pending, start] = useTransition();
  const [error, setError] = useState<string>();
  if (chosen) return null;
  return (
    <>
      <Button
        variant="primary"
        block
        disabled={pending}
        aria-label={`Escolher ${name}`}
        onClick={() =>
          start(async () => {
            const r = await choosePackageAction(slug, packageId);
            setError(r.status === "error" ? r.message : undefined);
          })
        }
      >
        {pending ? "Salvando…" : "Escolher pacote"}
      </Button>
      {error && <p role="alert">{error}</p>}
    </>
  );
}
