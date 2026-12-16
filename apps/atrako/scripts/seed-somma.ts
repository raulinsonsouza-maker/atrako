/**
 * Workspace Somma Equipamentos (inside sales) + CaptureForm do site.
 *
 *   npx tsx scripts/seed-somma.ts
 *
 * Login: crm@sommaequipamentos.com / SOMMA_OWNER_PASSWORD (padrão local Somma@2026)
 * Site:  https://atrako.com.br/somma
 * CRM:   https://atrako.com.br/somma/crm
 */

import { prisma } from "../lib/db";
import { hashPassword } from "../lib/authSecurity";
import { ensureSommaLpForm } from "../lib/somma/ensure-forms";
import { ensureDefaultPipeline } from "../lib/modules/crm";
import { applyWorkspaceEdition } from "../lib/modules/apply-edition";
import { Prisma } from "../lib/generated/prisma";

const EMAIL = "crm@sommaequipamentos.com";
const PASSWORD = process.env.SOMMA_OWNER_PASSWORD?.trim() || "Somma@2026";
const SLUG = "somma";
const LOGO = "/lp/somma/assets/images/logo-somma.png";
const LOGO_ON_DARK = "/lp/somma/assets/images/logo-somma-white.png";
const PRIMARY = "#ba0011";

async function upsertCliente() {
  const existing = await prisma.cliente.findFirst({
    where: {
      OR: [{ slug: SLUG }, { nome: { contains: "somma", mode: "insensitive" } }],
    },
  });
  const data = {
    nome: "Somma Equipamentos",
    slug: SLUG,
    ativo: true,
    logoUrl: LOGO,
    segmento: "B2B industrial",
    produtoServico:
      "Componentes e engenharia para movimentação de materiais: rolos, mesas de impacto, cavaletes, alinhadores, raspadores, tambores, tubulações, bases, linha ferroviária, fixadores, revestimento/reforma e projetos especiais.",
    modeloNegocio: "Venda consultiva B2B de produtos e serviços industriais, com atendimento técnico.",
    publicoAlvo:
      "Operações de mineração, portuário, ferroviário, siderurgia, papel e celulose, cimenteira, agronegócio e OEM.",
    objetivoProjeto: "Captar pedidos de atendimento técnico e converter leads no funil inside sales.",
    objetivoMidia: "leads",
  };
  if (existing) {
    return prisma.cliente.update({ where: { id: existing.id }, data });
  }
  return prisma.cliente.create({ data });
}

async function upsertOwner(clienteId: string, password: string) {
  const passwordHash = await hashPassword(password);
  const existing = await prisma.workspaceMember.findFirst({
    where: { email: EMAIL },
  });
  if (existing) {
    return prisma.workspaceMember.update({
      where: { id: existing.id },
      data: {
        clienteId,
        email: EMAIL,
        passwordHash,
        passwordUpdatedAt: new Date(),
        role: "OWNER",
        active: true,
        name: "Somma Equipamentos",
      },
    });
  }
  return prisma.workspaceMember.create({
    data: {
      clienteId,
      email: EMAIL,
      name: "Somma Equipamentos",
      role: "OWNER",
      active: true,
      passwordHash,
      passwordUpdatedAt: new Date(),
    },
  });
}

async function main() {
  const password = PASSWORD;
  const cliente = await upsertCliente();
  console.log("Cliente:", cliente.id, cliente.nome, cliente.slug);

  const member = await upsertOwner(cliente.id, password);
  console.log("OWNER:", member.email);

  const form = await ensureSommaLpForm(cliente.id);
  console.log("Form:", form);

  await ensureDefaultPipeline(cliente.id);
  await applyWorkspaceEdition(cliente.id, "inside_sales");
  console.log("Edição: inside_sales");

  const settings = await prisma.workspaceSettings.findUnique({ where: { clienteId: cliente.id } });
  const messagingPrefs = {
    ...((settings?.messagingPrefs as object) || {}),
    attendance: {
      about:
        "A Somma Equipamentos desenvolve componentes e engenharia para manter operações industriais em movimento, com sede em Hortolândia.",
      sells:
        "Produtos para transportadores, proteção de correia, soluções especiais e serviços de revestimento, reforma, engenharia e simulação.",
      conditions: "Atendimento técnico em horário comercial. WhatsApp +55 19 2119-0448.",
      tone: "Técnico, consultivo e direto — sem pressão comercial no primeiro contato.",
      handoffWhen: "Lead pediu humano, precisa de especificação técnica ou já está pronto para orçamento.",
      mode: "assist",
      waEnabled: true,
      hourPreset: "weekdays",
      hourStart: "08:00",
      hourEnd: "18:00",
      offerKind: "none",
    },
  };

  await prisma.workspaceSettings.upsert({
    where: { clienteId: cliente.id },
    create: {
      clienteId: cliente.id,
      primaryColor: PRIMARY,
      logoOnDarkUrl: LOGO_ON_DARK,
      messagingPrefs: messagingPrefs as Prisma.InputJsonValue,
    },
    update: {
      primaryColor: PRIMARY,
      logoOnDarkUrl: LOGO_ON_DARK,
      messagingPrefs: messagingPrefs as Prisma.InputJsonValue,
    },
  });

  console.log("OK — inside_sales, assistência, sem playbook de franquia/COF e sem pixel Meta.");
  console.log("Site:  https://atrako.com.br/somma");
  console.log("CRM:   https://atrako.com.br/somma/crm");
  console.log(`Login: ${EMAIL} / ${password}`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
