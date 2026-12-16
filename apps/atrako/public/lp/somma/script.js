const header = document.querySelector("[data-header]");
const menuToggle = document.querySelector("[data-menu-toggle]");
const nav = document.querySelector("[data-nav]");

const closeMenu = () => {
  menuToggle?.setAttribute("aria-expanded", "false");
  nav?.classList.remove("is-open");
  document.body.classList.remove("menu-open");
};

const syncHeader = () => header?.classList.toggle("is-scrolled", window.scrollY > 24);
syncHeader();
window.addEventListener("scroll", syncHeader, { passive: true });

menuToggle?.addEventListener("click", () => {
  const isOpen = menuToggle.getAttribute("aria-expanded") === "true";
  menuToggle.setAttribute("aria-expanded", String(!isOpen));
  nav.classList.toggle("is-open", !isOpen);
  document.body.classList.toggle("menu-open", !isOpen);
});

nav?.querySelectorAll("a").forEach((link) => {
  link.addEventListener("click", closeMenu);
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") closeMenu();
});

window.addEventListener("resize", () => {
  if (window.innerWidth > 1100) closeMenu();
});

const revealObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        revealObserver.unobserve(entry.target);
      }
    });
  },
  { threshold: 0.12 }
);

document.querySelectorAll("[data-reveal]").forEach((element) => revealObserver.observe(element));

const filters = document.querySelectorAll("[data-filter]");
const productButtons = document.querySelectorAll("[data-product]");
const productStage = document.querySelector("[data-product-stage]");
const productImage = document.querySelector("[data-product-image]");
const productImageLink = document.querySelector("[data-product-image-link]");
const productTitle = document.querySelector("[data-product-title]");
const productCategory = document.querySelector("[data-product-category]");
const productLink = document.querySelector("[data-product-link]");

const products = {
  rolos: ["Rolos", "Transportadores", "/somma/assets/images/rolo-impacto.png", "Rolos industriais Somma", "/somma/paginas/rolos.html"],
  mesa: ["Mesas de Impacto Amortecidas", "Transportadores", "/somma/assets/images/mesa-impacto.png", "Mesa de impacto amortecida Somma", "/somma/paginas/mesas-de-impacto.html"],
  cavaletes: ["Cavaletes", "Transportadores", "/somma/assets/images/cavalete.png", "Cavalete industrial Somma", "/somma/paginas/cavaletes.html"],
  alinhadores: ["Alinhadores de Correia", "Transportadores", "/somma/assets/images/alinhador.png", "Alinhador de correia Somma", "/somma/paginas/alinhadores-de-correia.html"],
  raspadores: ["Raspadores e Limpadores", "Proteção e limpeza", "/somma/assets/images/raspador.png", "Raspador industrial Somma", "/somma/paginas/raspadores-e-limpadores.html"],
  tambores: ["Tambores", "Transportadores", "/somma/assets/images/tambor.png", "Tambor revestido Somma", "/somma/paginas/tambores.html"],
  tubulacoes: ["Tubulações", "Proteção e limpeza", "/somma/assets/images/tubulacoes.png", "Tubulação industrial revestida Somma", "/somma/paginas/tubulacoes.html"],
  bases: ["Bases Auto-Tensionadoras", "Soluções especiais", "/somma/assets/images/base-motor.png", "Base auto-tensionadora para motores", "/somma/paginas/bases-auto-tensionadoras.html"],
  projetos: ["Projetos e Soluções Especiais", "Soluções especiais", "/somma/assets/images/solucoes-especiais.png", "Solução industrial especial Somma", "/somma/paginas/projetos-especiais.html"],
  ferroviaria: ["Linha Ferroviária", "Soluções especiais", "/somma/assets/images/ferroviario-produto.png", "Aparelho para mudança de via ferroviária", "/somma/paginas/linha-ferroviaria.html"],
  fixadores: ["Linha de Fixadores", "Soluções especiais", "/somma/assets/images/rolo-detalhe.png", "Componentes e fixadores industriais Somma", "/somma/paginas/linha-de-fixadores.html"],
};

const selectProduct = (button, immediate = false) => {
  const product = products[button?.dataset.product];
  if (!product || !productImage || !productImageLink || !productTitle || !productCategory || !productLink) return;

  productButtons.forEach((item) => item.classList.toggle("is-active", item === button));
  if (!immediate) productStage?.classList.add("is-changing");

  window.setTimeout(() => {
    productTitle.textContent = product[0];
    productCategory.textContent = product[1];
    productImage.src = product[2];
    productImage.alt = product[3];
    productImageLink.href = product[4];
    productImageLink.setAttribute("aria-label", `Ver detalhes de ${product[0]}`);
    productLink.href = product[4];
    productStage?.classList.remove("is-changing");
  }, immediate ? 0 : 170);
};

productButtons.forEach((button) => button.addEventListener("click", () => selectProduct(button)));

filters.forEach((button) => {
  button.addEventListener("click", () => {
    const filter = button.dataset.filter;
    filters.forEach((item) => item.classList.toggle("is-active", item === button));
    productButtons.forEach((item) => {
      item.classList.toggle("is-hidden", filter !== "all" && item.dataset.category !== filter);
    });
    const firstVisible = [...productButtons].find((item) => !item.classList.contains("is-hidden"));
    if (firstVisible) selectProduct(firstVisible);
  });
});

const industries = {
  mineracao: ["Mineração", "M", "Componentes e engenharia para ambientes severos, altas cargas e operação contínua.", ["Transporte contínuo", "Proteção de ativos", "Alta abrasão"]],
  portuario: ["Portuário", "P", "Soluções robustas para movimentação de granéis, exposição marítima e ciclos intensivos.", ["Movimentação de granéis", "Ambiente corrosivo", "Disponibilidade"]],
  ferroviario: ["Ferroviário", "F", "Sistemas e componentes projetados para segurança, precisão e confiabilidade da via.", ["Via permanente", "Segurança operacional", "Alta resistência"]],
  siderurgia: ["Siderurgia", "S", "Engenharia preparada para altas temperaturas, impacto e exigências de produção contínua.", ["Altas temperaturas", "Impacto severo", "Produção contínua"]],
  papel: ["Papel e Celulose", "C", "Componentes para fluxos constantes, controle de materiais e maior vida útil dos ativos.", ["Fluxo contínuo", "Controle de materiais", "Vida útil"]],
  cimenteira: ["Cimenteira", "C", "Soluções para materiais abrasivos, poeira intensa e linhas de transporte exigentes.", ["Abrasão", "Vedação", "Transporte pesado"]],
  agronegocio: ["Agronegócio", "A", "Desempenho confiável para armazenagem, processamento e movimentação em grande escala.", ["Armazenagem", "Processamento", "Movimentação"]],
  fertilizantes: ["Fertilizantes e OEM", "O", "Projetos sob medida para processos químicos e integração com fabricantes de equipamentos.", ["Projetos especiais", "Integração OEM", "Resistência química"]],
};

const industryTabs = document.querySelectorAll("[data-industry]");
const industryTitle = document.querySelector("[data-industry-title]");
const industryDescription = document.querySelector("[data-industry-description]");
const industryMonogram = document.querySelector("[data-industry-monogram]");
const industryCapabilities = document.querySelector("[data-industry-capabilities]");
const industryStage = document.querySelector("[data-industry-stage]");

industryTabs.forEach((tab) => {
  tab.addEventListener("click", () => {
    const content = industries[tab.dataset.industry];
    if (!content || !industryTitle || !industryDescription || !industryMonogram || !industryCapabilities) return;

    industryTabs.forEach((item) => {
      const isCurrent = item === tab;
      item.classList.toggle("is-active", isCurrent);
      item.setAttribute("aria-selected", String(isCurrent));
    });

    industryStage?.classList.add("is-changing");
    window.setTimeout(() => {
      industryTitle.textContent = content[0];
      industryMonogram.textContent = content[1];
      industryDescription.textContent = content[2];
      industryCapabilities.replaceChildren(...content[3].map((item) => {
        const tag = document.createElement("span");
        tag.textContent = item;
        return tag;
      }));
      industryStage?.classList.remove("is-changing");
    }, 180);
  });
});

const newsletter = document.querySelector("[data-newsletter]");
newsletter?.addEventListener("submit", (event) => {
  event.preventDefault();
  const status = newsletter.querySelector("[data-form-status]");
  if (status) status.textContent = "Cadastro recebido. Obrigado por acompanhar a Somma.";
  newsletter.reset();
});

const year = document.querySelector("[data-year]");
if (year) year.textContent = new Date().getFullYear();


const onlyDigits = (value) => String(value || "").replace(/\D/g, "");

const maskPhone = (value) => {
  const digits = onlyDigits(value).slice(0, 11);
  if (!digits) return "";
  if (digits.length <= 2) return `(${digits}`;
  if (digits.length <= 6) return `(${digits.slice(0, 2)}) ${digits.slice(2)}`;
  if (digits.length <= 10) return `(${digits.slice(0, 2)}) ${digits.slice(2, 6)}-${digits.slice(6)}`;
  return `(${digits.slice(0, 2)}) ${digits.slice(2, 7)}-${digits.slice(7)}`;
};

const maskName = (value) =>
  String(value || "")
    .replace(/[^\p{L}\s'-]/gu, "")
    .replace(/\s{2,}/g, " ")
    .slice(0, 80);

const maskCompany = (value) =>
  String(value || "")
    .replace(/[^\p{L}\p{N}\s.&'/-]/gu, "")
    .replace(/\s{2,}/g, " ")
    .slice(0, 80);

const maskCity = (value) =>
  String(value || "")
    .replace(/[^\p{L}\s'-]/gu, "")
    .replace(/\s{2,}/g, " ")
    .slice(0, 60);

const maskEmail = (value) => String(value || "").replace(/\s+/g, "").toLowerCase().slice(0, 120);

const maskMessage = (value) => String(value || "").slice(0, 500);

const applyMask = (field) => {
  const mask = field.getAttribute("data-mask");
  if (!mask) return;
  const start = field.selectionStart;
  const before = field.value;
  if (mask === "phone") field.value = maskPhone(field.value);
  if (mask === "name") field.value = maskName(field.value);
  if (mask === "company") field.value = maskCompany(field.value);
  if (mask === "city") field.value = maskCity(field.value);
  if (mask === "email") field.value = maskEmail(field.value);
  if (mask === "message") field.value = maskMessage(field.value);
  if (typeof start === "number" && field.value.length >= before.length) {
    try {
      field.setSelectionRange(field.value.length, field.value.length);
    } catch {
      /* type=email não aceita seleção em alguns browsers */
    }
  }
};

const fieldError = (form, name, message) => {
  const input = form.querySelector(`[name="${name}"]`);
  const error = form.querySelector(`[data-error-for="${name}"]`);
  input?.classList.toggle("is-invalid", Boolean(message));
  if (error) error.textContent = message || "";
};

const validateLeadForm = (form) => {
  const data = Object.fromEntries(new FormData(form));
  const errors = {};
  const name = maskName(data.name).trim();
  const company = maskCompany(data.company).trim();
  const phone = onlyDigits(data.phone);
  const email = maskEmail(data.email);
  const interest = String(data.interest || "").trim();
  const city = maskCity(data.city).trim();
  const state = String(data.state || "").trim().toUpperCase();
  const message = maskMessage(data.message).trim();

  if (name.length < 2) errors.name = "Informe o nome completo.";
  if (company.length < 2) errors.company = "Informe a empresa.";
  if (phone.length !== 10 && phone.length !== 11) errors.phone = "Use DDD e o número, no formato (19) 99999-9999.";
  if (!/^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i.test(email)) errors.email = "Informe um e-mail válido.";
  if (!interest) errors.interest = "Selecione o interesse.";
  if (city.length < 2) errors.city = "Informe a cidade.";
  if (!state) errors.state = "Selecione a UF.";

  ["name", "company", "phone", "email", "interest", "city", "state", "message"].forEach((field) => {
    fieldError(form, field, errors[field] || "");
  });

  return {
    ok: Object.keys(errors).length === 0,
    values: { name, company, phone: maskPhone(phone), email, interest, city, state, message },
  };
};

const leadStartedAt = Date.now();
document.querySelectorAll("[data-lead-form]").forEach((form) => {
  form.querySelectorAll("[data-mask]").forEach((field) => {
    field.addEventListener("input", () => {
      applyMask(field);
      fieldError(form, field.name, "");
    });
    field.addEventListener("blur", () => applyMask(field));
  });
  form.querySelectorAll("select").forEach((field) => {
    field.addEventListener("change", () => fieldError(form, field.name, ""));
  });

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    const status = form.querySelector("[data-form-status]");
    const data = Object.fromEntries(new FormData(form));
    if ((data.website || "").trim()) {
      if (status) {
        status.classList.remove("is-error");
        status.classList.add("is-ok");
        status.textContent = "Pedido recebido. A equipe da Somma retorna em breve.";
      }
      form.reset();
      return;
    }
    const check = validateLeadForm(form);
    if (!check.ok) {
      if (status) {
        status.classList.add("is-error");
        status.classList.remove("is-ok");
        status.textContent = "Revise os campos destacados para enviar o pedido.";
      }
      form.querySelector(".is-invalid")?.focus();
      return;
    }
    const wait = 2500 - (Date.now() - leadStartedAt);
    if (wait > 0) await new Promise((resolve) => setTimeout(resolve, wait));
    const answers = [
      { fieldId: "name", value: check.values.name },
      { fieldId: "company", value: check.values.company },
      { fieldId: "phone", value: check.values.phone },
      { fieldId: "email", value: check.values.email },
      { fieldId: "interest", value: check.values.interest },
      { fieldId: "city", value: check.values.city },
      { fieldId: "state", value: check.values.state },
      { fieldId: "message", value: check.values.message },
    ];
    if (status) {
      status.classList.remove("is-error", "is-ok");
      status.textContent = "Enviando...";
    }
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
      if (status) {
        status.classList.add("is-ok");
        status.classList.remove("is-error");
        status.textContent = "Pedido recebido. A equipe da Somma retorna em breve.";
      }
      form.reset();
      form.querySelectorAll(".field-error").forEach((node) => {
        node.textContent = "";
      });
    } catch (error) {
      if (status) {
        status.classList.add("is-error");
        status.classList.remove("is-ok");
        status.textContent = error instanceof Error ? error.message : "Não foi possível enviar. Tente novamente.";
      }
    } finally {
      if (submit) submit.disabled = false;
    }
  });
});
