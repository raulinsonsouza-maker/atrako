/**
 * Ajusta o site copiado da Somma para /somma: links, asset institucional e form de lead.
 *   node scripts/prepare-somma-site.mjs
 */
import { readdirSync, readFileSync, writeFileSync, copyFileSync, existsSync, unlinkSync } from "node:fs";
import { join } from "node:path";

const root = join(process.cwd(), "public/lp/somma");
const PREFIX = "/somma";

const INTERESTS = [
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
];

const UFS = [
  "AC", "AL", "AP", "AM", "BA", "CE", "DF", "ES", "GO", "MA", "MT", "MS", "MG",
  "PA", "PB", "PR", "PE", "PI", "RJ", "RN", "RS", "RO", "RR", "SC", "SP", "SE", "TO",
];

function leadFormHtml(idSuffix = "", selectedInterest = "") {
  const sid = idSuffix ? `-${idSuffix}` : "";
  const interestOpts = INTERESTS.map((item) => {
    const selected = item === selectedInterest ? " selected" : "";
    return `<option value="${item}"${selected}>${item}</option>`;
  }).join("");
  const ufOpts = UFS.map((uf) => `<option value="${uf}">${uf}</option>`).join("");
  return `<form class="lead-form" id="pedido" data-lead-form novalidate>
            <label class="sr-only" for="somma-website${sid}">Website</label>
            <input class="lead-honeypot" id="somma-website${sid}" name="website" type="text" tabindex="-1" autocomplete="off" />
            <div class="lead-grid">
              <label>Nome
                <input name="name" type="text" autocomplete="name" maxlength="80" placeholder="Seu nome completo" data-mask="name" required />
                <span class="field-error" data-error-for="name"></span>
              </label>
              <label>Empresa
                <input name="company" type="text" autocomplete="organization" maxlength="80" placeholder="Nome da empresa" data-mask="company" required />
                <span class="field-error" data-error-for="company"></span>
              </label>
              <label>WhatsApp
                <input name="phone" type="tel" autocomplete="tel" inputmode="tel" maxlength="15" placeholder="(19) 99999-9999" data-mask="phone" required />
                <span class="field-error" data-error-for="phone"></span>
              </label>
              <label>E-mail
                <input name="email" type="email" autocomplete="email" maxlength="120" placeholder="nome@empresa.com" data-mask="email" required />
                <span class="field-error" data-error-for="email"></span>
              </label>
              <label class="lead-span">Interesse
                <select name="interest" required>
                  <option value="">Selecione o produto ou serviço</option>
                  ${interestOpts}
                </select>
                <span class="field-error" data-error-for="interest"></span>
              </label>
              <label>Cidade
                <input name="city" type="text" autocomplete="address-level2" maxlength="60" placeholder="Cidade da operação" data-mask="city" required />
                <span class="field-error" data-error-for="city"></span>
              </label>
              <label>UF
                <select name="state" required>
                  <option value="">Selecione a UF</option>
                  ${ufOpts}
                </select>
                <span class="field-error" data-error-for="state"></span>
              </label>
              <label class="lead-span">Mensagem
                <textarea name="message" rows="4" maxlength="500" placeholder="Descreva o desafio, equipamento ou prazo, se quiser." data-mask="message"></textarea>
                <span class="field-error" data-error-for="message"></span>
              </label>
            </div>
            <button class="button button-primary" type="submit">Enviar pedido</button>
            <p class="form-status" aria-live="polite" data-form-status></p>
          </form>`;
}

function contactPanelHtml(includeLinkedin) {
  const extra = includeLinkedin
    ? `            <a class="contact-card" href="https://www.linkedin.com/company/somma-equipamentos/" target="_blank" rel="noreferrer">
              <span class="contact-card-label">LinkedIn</span>
              <strong>Somma Equipamentos</strong>
              <span class="contact-card-help">Acompanhe a empresa</span>
            </a>`
    : `            <a class="contact-card" href="tel:+551921190448">
              <span class="contact-card-label">Telefone</span>
              <strong>+55 19 2119-0448</strong>
              <span class="contact-card-help">Segunda a sexta, horário comercial</span>
            </a>`;
  return `          <aside class="contact-panel" data-reveal>
            <p class="contact-panel-kicker">Canais diretos</p>
            <h3>Fale com a equipe</h3>
            <p class="contact-panel-copy">Atendimento técnico em horário comercial. Para registrar um pedido, use o formulário.</p>
            <a class="contact-card" href="https://api.whatsapp.com/send?phone=551921190448" target="_blank" rel="noreferrer">
              <span class="contact-card-label">WhatsApp</span>
              <strong>+55 19 2119-0448</strong>
              <span class="contact-card-help">Conversa direta com a Somma</span>
            </a>
            <a class="contact-card" href="mailto:contato@sommaequipamentos.com">
              <span class="contact-card-label">E-mail</span>
              <strong>contato@sommaequipamentos.com</strong>
              <span class="contact-card-help">Retorno da equipe comercial</span>
            </a>
${extra}
            <p class="contact-panel-note">O pedido pelo formulário entra no funil da equipe e recebe retorno técnico.</p>
          </aside>`;
}

function rewriteHome(html) {
  return html
    .replaceAll('href="assets/', `href="${PREFIX}/assets/`)
    .replaceAll('src="assets/', `src="${PREFIX}/assets/`)
    .replaceAll('href="styles.css"', `href="${PREFIX}/styles.css"`)
    .replaceAll('src="script.js"', `src="${PREFIX}/script.js"`)
    .replaceAll('href="paginas/', `href="${PREFIX}/paginas/`);
}

function rewriteInner(html) {
  return html
    .replaceAll('href="../index.html#', `href="${PREFIX}/#`)
    .replaceAll('href="../index.html"', `href="${PREFIX}/"`)
    .replaceAll('src="../assets/', `src="${PREFIX}/assets/`)
    .replaceAll('href="../assets/', `href="${PREFIX}/assets/`)
    .replaceAll('href="../styles.css"', `href="${PREFIX}/styles.css"`)
    .replaceAll('href="../detail.css"', `href="${PREFIX}/detail.css"`)
    .replaceAll('src="../script.js"', `src="${PREFIX}/script.js"`)
    .replace(/href="([a-z0-9-]+\.html)"/g, `href="${PREFIX}/paginas/$1"`);
}

function injectHomeForm(html) {
  const contactBlock = `      <section class="contact" id="contato">
        <div class="container contact-grid">
          <div data-reveal>
            <p class="eyebrow light">Vamos conversar</p>
            <h2>Qual é o próximo desafio da sua operação?</h2>
            <p class="contact-lead">Preencha o pedido com os dados da operação. A equipe da Somma retorna com o atendimento técnico.</p>
            ${leadFormHtml("home")}
          </div>
${contactPanelHtml(true)}
        </div>
      </section>`;
  let next = html.replace(
    /<section class="contact" id="contato">[\s\S]*?<\/section>/,
    contactBlock,
  );
  next = next.replace(
    '<a href="#atuacao">Áreas de atuação</a>',
    '<a href="#atuacao">Áreas de atuação</a>\n          <a href="#contato">Contato</a>',
  );
  next = next.replace(
    /<a class="header-contact" href="https:\/\/api\.whatsapp\.com\/send\?phone=551921190448"[^>]*>[\s\S]*?<\/a>/,
    '<a class="header-contact" href="#contato">Falar com a Somma</a>',
  );
  return next;
}

function injectInnerForm(html, file) {
  const slug = file.replace(/\.html$/, "");
  const section = `      <section class="contact" id="contato">
        <div class="container contact-grid">
          <div data-reveal>
            <p class="eyebrow light">Vamos conversar</p>
            <h2>Qual é o próximo desafio da sua operação?</h2>
            <p class="contact-lead">Preencha o pedido com os dados da operação. A equipe da Somma retorna com o atendimento técnico.</p>
            ${leadFormHtml(slug)}
          </div>
${contactPanelHtml(false)}
        </div>
      </section>
`;
  let next = html.replace(
    '<a href="/somma/#atuacao">Áreas de atuação</a>',
    '<a href="/somma/#atuacao">Áreas de atuação</a>\n          <a href="#contato">Contato</a>',
  );
  next = next.replace(
    /<section class="detail-cta">/,
    `${section}      <section class="detail-cta">`,
  );
  next = next.replace(
    'href="https://api.whatsapp.com/send?phone=551921190448" target="_blank" rel="noreferrer">Solicitar atendimento</a>',
    'href="#contato">Solicitar atendimento</a>',
  );
  next = next.replace(
    /<a class="header-contact" href="https:\/\/api\.whatsapp\.com\/send\?phone=551921190448"[^>]*>Falar com a Somma<\/a>/,
    '<a class="header-contact" href="#contato">Falar com a Somma</a>',
  );
  next = next.replace(
    /<a class="button button-ghost" href="https:\/\/api\.whatsapp\.com\/send\?phone=551921190448"[^>]*>Iniciar conversa<\/a>/,
    '<a class="button" href="#contato">Enviar pedido</a>',
  );
  return next;
}

const broken = join(root, "assets/images/somma-institucional.png");
const photo = join(root, "assets/images/hero-industrial2.jpg");
if (existsSync(broken)) {
  const head = readFileSync(broken, "utf8").slice(0, 20).toLowerCase();
  if (head.includes("<!doctype") || head.includes("<html")) unlinkSync(broken);
}
copyFileSync(photo, join(root, "assets/images/somma-institucional.jpg"));

const homePath = join(root, "index.html");
let home = rewriteHome(readFileSync(homePath, "utf8"));
home = injectHomeForm(home);
writeFileSync(homePath, home);

const pagesDir = join(root, "paginas");
for (const file of readdirSync(pagesDir).filter((name) => name.endsWith(".html"))) {
  const path = join(pagesDir, file);
  let html = rewriteInner(readFileSync(path, "utf8"));
  html = html.replaceAll(
    "/somma/assets/images/somma-institucional.png",
    "/somma/assets/images/somma-institucional.jpg",
  );
  html = injectInnerForm(html, file);
  writeFileSync(path, html);
}

const scriptPath = join(root, "script.js");
let script = readFileSync(scriptPath, "utf8");
script = script
  .replaceAll('"assets/images/', '"/somma/assets/images/')
  .replaceAll('"paginas/', '"/somma/paginas/');
if (!script.includes("data-lead-form")) {
  script += `

const leadStartedAt = Date.now();
document.querySelectorAll("[data-lead-form]").forEach((form) => {
  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    const status = form.querySelector("[data-form-status]");
    const data = Object.fromEntries(new FormData(form));
    if ((data.website || "").trim()) {
      if (status) status.textContent = "Pedido recebido. A equipe da Somma retorna em breve.";
      form.reset();
      return;
    }
    const wait = 2500 - (Date.now() - leadStartedAt);
    if (wait > 0) await new Promise((resolve) => setTimeout(resolve, wait));
    const answers = [
      { fieldId: "name", value: String(data.name || "").trim() },
      { fieldId: "company", value: String(data.company || "").trim() },
      { fieldId: "phone", value: String(data.phone || "").trim() },
      { fieldId: "email", value: String(data.email || "").trim() },
      { fieldId: "interest", value: String(data.interest || "").trim() },
      { fieldId: "city", value: String(data.city || "").trim() },
      { fieldId: "state", value: String(data.state || "").trim().toUpperCase() },
      { fieldId: "message", value: String(data.message || "").trim() },
    ];
    const missing = answers.filter((item) => item.fieldId !== "message" && !item.value);
    if (missing.length) {
      if (status) status.textContent = "Preencha os campos obrigatórios para enviar o pedido.";
      return;
    }
    if (status) status.textContent = "Enviando...";
    const submit = form.querySelector("button[type=submit]");
    if (submit) submit.disabled = true;
    try {
      const params = new URLSearchParams(window.location.search);
      const attribution = {};
      ["utm_source","utm_medium","utm_campaign","utm_content","utm_term","utm_id","gclid","fbclid"].forEach((key) => {
        const value = params.get(key);
        if (value) attribution[key] = value.slice(0, 200);
      });
      const response = await fetch("/api/atrako/forms", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "complete",
          slug: "somma-lp",
          answers,
          startedAt: leadStartedAt,
          pageSlug: "somma-site",
          pageUrl: window.location.href,
          formSlug: "somma-lp",
          referrer: document.referrer || undefined,
          ...attribution,
        }),
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(result.error || "Não foi possível enviar. Tente novamente.");
      if (status) status.textContent = "Pedido recebido. A equipe da Somma retorna em breve.";
      form.reset();
    } catch (error) {
      if (status) status.textContent = error instanceof Error ? error.message : "Não foi possível enviar. Tente novamente.";
    } finally {
      if (submit) submit.disabled = false;
    }
  });
});
`;
}
writeFileSync(scriptPath, script);

const cssPath = join(root, "styles.css");
let css = readFileSync(cssPath, "utf8");
if (!css.includes(".lead-form")) {
  css += `
.contact .lead-form { margin-top: 2.2rem; max-width: 640px; }
.lead-grid { display: grid; grid-template-columns: 1fr 1fr; gap: .9rem 1rem; }
.lead-form label { display: flex; flex-direction: column; gap: .35rem; color: rgba(255,255,255,.72); font-size: .78rem; }
.lead-form input, .lead-form select, .lead-form textarea { width: 100%; border: 0; border-bottom: 1px solid rgba(255,255,255,.35); background: transparent; color: var(--white); padding: .7rem 0; outline: none; font: inherit; }
.lead-form select { appearance: none; }
.lead-form option { color: var(--ink); }
.lead-span { grid-column: 1 / -1; }
.lead-form .button { margin-top: 1.3rem; }
.lead-honeypot { position: absolute; left: -9999px; width: 1px; height: 1px; opacity: 0; }
.contact .form-status { color: #f0d0d3; }
@media (max-width: 720px) { .lead-grid { grid-template-columns: 1fr; } }
`;
}
writeFileSync(cssPath, css);

const readme = join(root, "README.md");
if (existsSync(readme)) unlinkSync(readme);

console.log("Somma site prepared at", root);
