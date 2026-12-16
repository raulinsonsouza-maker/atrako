/**
 * Spec do CaptureForm do site Somma Equipamentos.
 */

import type { FormStep } from "@atrako/forms";

export const SOMMA_INTEREST_OPTIONS = [
  "Rolos",
  "Mesas de impacto",
  "Cavaletes",
  "Alinhadores de correia",
  "Raspadores e limpadores",
  "Tambores",
  "Tubulações",
  "Bases auto-tensionadoras",
  "Projetos e soluções especiais",
  "Linha ferroviária",
  "Linha de fixadores",
  "Revestimento e reforma",
  "Engenharia e simulação",
  "Outro",
] as const;

export const SOMMA_LP_FORM = {
  name: "Site Somma",
  slug: "somma-lp",
  source: "lp",
  steps: [
    {
      id: "lead",
      title: "Contato",
      fields: [
        { id: "name", type: "text" as const, label: "Nome", required: true },
        { id: "company", type: "text" as const, label: "Empresa", required: true },
        { id: "phone", type: "phone" as const, label: "WhatsApp", required: true },
        { id: "email", type: "email" as const, label: "E-mail", required: true },
        {
          id: "interest",
          type: "choice" as const,
          label: "Interesse",
          required: true,
          options: [...SOMMA_INTEREST_OPTIONS],
        },
        { id: "city", type: "text" as const, label: "Cidade", required: true },
        { id: "state", type: "state" as const, label: "UF", required: true },
        { id: "message", type: "text" as const, label: "Mensagem", required: false },
      ],
    },
  ] satisfies FormStep[],
};
