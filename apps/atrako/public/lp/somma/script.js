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
