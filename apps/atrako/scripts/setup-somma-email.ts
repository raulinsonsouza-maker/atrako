/**
 * Identidade de e-mail da Somma: tema (#ba0011 + logo branco), remetente/rodapé
 * e site canônico nesta fase em https://atrako.com.br/somma.
 * Resend no domínio próprio só entra quando houver domínio verificado. Idempotente.
 *
 * Uso:
 *   npx tsx apps/atrako/scripts/setup-somma-email.ts [--slug=somma] [--origin=https://atrako.com.br]
 */

import { prisma } from "../lib/db";
import { Prisma } from "../lib/generated/prisma";
import { sanitizeTheme, defaultTheme } from "../lib/flows/theme";

const LEAD_EMAILS = ["contato@sommaequipamentos.com"];
const FOOTER_ADDRESS = "Somma Equipamentos · Hortolândia/SP · contato@sommaequipamentos.com";
const LEGAL = "Você recebe este e-mail porque pediu contato com a Somma Equipamentos.";

async function main() {
  const args = process.argv.slice(2);
  const idArg = args.find((a) => a.startsWith("--id="))?.slice(5);
  const slugArg = args.find((a) => a.startsWith("--slug="))?.slice(7) || "somma";
  const origin = (
    args.find((a) => a.startsWith("--origin="))?.slice(9) || "https://atrako.com.br"
  ).replace(/\/$/, "");
  const site = `${origin}/somma`;
  const socials = { site, linkedin: "https://www.linkedin.com/company/somma-equipamentos/" };

  const cliente = idArg
    ? await prisma.cliente.findUnique({ where: { id: idArg }, select: { id: true, nome: true } })
    : await prisma.cliente.findFirst({ where: { slug: slugArg }, select: { id: true, nome: true } });
  if (!cliente) throw new Error(`Workspace não encontrado (${idArg ?? slugArg})`);

  const theme = sanitizeTheme(
    {
      logoUrl: `${origin}/lp/somma/assets/images/logo-somma-white.png`,
      logoWidth: 160,
      headerAlign: "center",
      headerBg: "#ba0011",
      colors: {
        accent: "#ba0011",
        buttonText: "#ffffff",
        background: "#f5f5f2",
        card: "#ffffff",
        text: "#151515",
        muted: "#6f706d",
      },
      font: "helvetica",
      buttonRadius: 2,
      buttonUppercase: false,
      couponStyle: "solid",
      signature: { name: "Equipe Somma", role: "Atendimento técnico", photoUrl: null },
      footer: { address: FOOTER_ADDRESS, legal: LEGAL, socials },
      tone: "formal",
    },
    defaultTheme({ logoUrl: null, primaryColor: "#ba0011", storeName: "Somma Equipamentos" }),
  );
  const themeJson = JSON.parse(JSON.stringify(theme)) as Prisma.InputJsonValue;
  const now = new Date();
  await prisma.emailTheme.upsert({
    where: { clienteId: cliente.id },
    create: { clienteId: cliente.id, draft: themeJson, published: themeJson, publishedAt: now, draftUpdatedAt: now },
    update: { draft: themeJson, published: themeJson, publishedAt: now, draftUpdatedAt: now },
  });

  const settings = await prisma.workspaceSettings.findUnique({
    where: { clienteId: cliente.id },
    select: { messagingPrefs: true, notifyPrefs: true, primaryColor: true, logoOnDarkUrl: true },
  });
  if (!settings) throw new Error("WorkspaceSettings ausente");

  const mp = (settings.messagingPrefs ?? {}) as Record<string, unknown>;
  const np = (settings.notifyPrefs ?? {}) as Record<string, unknown>;
  const hasLeadEmails = Array.isArray(np.leadEmails) && np.leadEmails.length > 0;

  await prisma.workspaceSettings.update({
    where: { clienteId: cliente.id },
    data: {
      primaryColor: settings.primaryColor || "#ba0011",
      logoOnDarkUrl: settings.logoOnDarkUrl || "/lp/somma/assets/images/logo-somma-white.png",
      messagingPrefs: {
        ...mp,
        senderName: "Somma Equipamentos",
        storeUrl: site,
        footerAddress: FOOTER_ADDRESS,
        legalText: LEGAL,
        socials,
      } as Prisma.InputJsonValue,
      ...(hasLeadEmails ? {} : { notifyPrefs: { ...np, leadEmails: LEAD_EMAILS } as Prisma.InputJsonValue }),
    },
  });

  await prisma.cliente.update({
    where: { id: cliente.id },
    data: { logoUrl: `${origin}/lp/somma/assets/images/logo-somma.png` },
  });

  console.log(
    JSON.stringify(
      {
        workspace: cliente.id,
        nome: cliente.nome,
        theme: "published",
        logo: theme.logoUrl,
        site,
        resend: "adiado até o domínio da Somma estar verificado",
        leadEmails: hasLeadEmails ? np.leadEmails : LEAD_EMAILS,
      },
      null,
      2,
    ),
  );
}

main()
  .catch((err) => {
    console.error(err);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
