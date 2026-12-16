/**
 * Garante o CaptureForm do site Somma no workspace.
 */

import { prisma } from "@/lib/db";
import { stripConsentFromSteps } from "@/lib/criar/form-test";
import { createCaptureForm, getCaptureFormBySlug } from "@/lib/modules/capture-form";
import { SOMMA_LP_FORM } from "./forms";

export async function ensureSommaLpForm(clienteId: string) {
  const steps = stripConsentFromSteps(SOMMA_LP_FORM.steps);
  const existing = await getCaptureFormBySlug(SOMMA_LP_FORM.slug);
  if (existing) {
    if (existing.clienteId !== clienteId) {
      throw new Error(`Slug ${SOMMA_LP_FORM.slug} já existe em outro workspace`);
    }
    await prisma.$executeRaw`
      UPDATE "CaptureForm"
      SET name = ${SOMMA_LP_FORM.name}, steps = ${JSON.stringify(steps)}::jsonb,
          source = ${SOMMA_LP_FORM.source}, status = 'PUBLISHED', active = true, "updatedAt" = NOW()
      WHERE id = ${existing.id}
    `;
    return { id: existing.id, slug: SOMMA_LP_FORM.slug, created: false as const };
  }
  const created = await createCaptureForm({
    clienteId,
    name: SOMMA_LP_FORM.name,
    slug: SOMMA_LP_FORM.slug,
    steps,
    source: SOMMA_LP_FORM.source,
    status: "PUBLISHED",
  });
  return { id: created.id, slug: created.slug, created: true as const };
}
