const menuToggle = document.querySelector(".nav__toggle");
const navigationMenu = document.querySelector(".nav__menu");
const navigationLinks = document.querySelectorAll(".nav a[href^='#']");
const themeToggle = document.querySelector(".theme-toggle");

const systemColorScheme = window.matchMedia("(prefers-color-scheme: dark)");
const savedTheme = localStorage.getItem("portfolio-theme");
const hasSavedTheme = savedTheme === "dark" || savedTheme === "light";
const initialTheme = hasSavedTheme ? savedTheme : systemColorScheme.matches ? "dark" : "light";

const updateTheme = (theme) => {
  const isDark = theme === "dark";
  document.documentElement.dataset.theme = theme;
  themeToggle.setAttribute("aria-pressed", String(isDark));
  themeToggle.setAttribute("aria-label", isDark ? "라이트 모드 켜기" : "다크 모드 켜기");
  themeToggle.textContent = isDark ? "라이트 모드" : "다크 모드";
};

updateTheme(initialTheme);

themeToggle.addEventListener("click", () => {
  const nextTheme = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
  updateTheme(nextTheme);
  localStorage.setItem("portfolio-theme", nextTheme);
});

systemColorScheme.addEventListener("change", (event) => {
  const savedPreference = localStorage.getItem("portfolio-theme");
  if (savedPreference !== "dark" && savedPreference !== "light") {
    updateTheme(event.matches ? "dark" : "light");
  }
});

const heroTitle = document.querySelector(".hero__title");
const fullHeroTitle = heroTitle.textContent;

if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
  let characterIndex = 0;
  heroTitle.textContent = "";
  heroTitle.classList.add("is-typing");

  const typeNextCharacter = () => {
    characterIndex += 1;
    heroTitle.textContent = fullHeroTitle.slice(0, characterIndex);

    if (characterIndex < fullHeroTitle.length) {
      window.setTimeout(typeNextCharacter, 75);
    } else {
      heroTitle.classList.remove("is-typing");
    }
  };

  typeNextCharacter();
}

const setMenuOpen = (isOpen) => {
  navigationMenu.classList.toggle("active", isOpen);
  menuToggle.setAttribute("aria-expanded", String(isOpen));
  menuToggle.setAttribute("aria-label", isOpen ? "메뉴 닫기" : "메뉴 열기");
};

menuToggle.addEventListener("click", () => {
  const isOpen = menuToggle.getAttribute("aria-expanded") === "true";
  setMenuOpen(!isOpen);
});

navigationLinks.forEach((link) => {
  link.addEventListener("click", () => setMenuOpen(false));
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") {
    setMenuOpen(false);
  }
});

const scrollTopButton = document.querySelector(".scroll-top");
const header = document.querySelector(".header");
const navigationSections = [...navigationLinks].map((link) => document.querySelector(link.hash));

const updateActiveNavigation = () => {
  const activationLine = header.getBoundingClientRect().bottom + 1;
  let activeSection = navigationSections[0];

  navigationSections.forEach((section) => {
    if (section.getBoundingClientRect().top <= activationLine) {
      activeSection = section;
    }
  });

  if (window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2) {
    activeSection = navigationSections[navigationSections.length - 1];
  }

  navigationLinks.forEach((link) => {
    if (link.hash === `#${activeSection.id}`) {
      link.setAttribute("aria-current", "location");
    } else {
      link.removeAttribute("aria-current");
    }
  });
};

const updateScrollEffects = () => {
  header.classList.toggle("is-scrolled", window.scrollY >= 60);
  scrollTopButton.classList.toggle("is-visible", window.scrollY >= 300);
  updateActiveNavigation();
};

window.addEventListener("scroll", updateScrollEffects, { passive: true });
updateScrollEffects();

scrollTopButton.addEventListener("click", () => {
  const behavior = window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth";
  window.scrollTo({ top: 0, behavior });
});

const revealTargets = document.querySelectorAll("main > section");

if ("IntersectionObserver" in window) {
  const revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.2 });

  revealTargets.forEach((target) => {
    target.classList.add("reveal");
    revealObserver.observe(target);
  });
}

const contactForm = document.querySelector(".contact__form");
const formFields = [...contactForm.querySelectorAll("input, textarea")];
const successMessage = contactForm.querySelector(".form__success");
const messageField = contactForm.querySelector("#message");
const messageCount = contactForm.querySelector("#message-count");
const requiredMessages = {
  name: "이름을 입력해 주세요.",
  email: "이메일을 입력해 주세요.",
  message: "메시지를 입력해 주세요.",
};
const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
let hasAttemptedSubmit = false;

const updateMessageCount = () => {
  messageCount.textContent = `${messageField.value.length} / ${messageField.maxLength}자`;
};

messageField.addEventListener("input", updateMessageCount);
updateMessageCount();

const getFieldError = (field) => {
  const value = field.value.trim();

  if (!value) {
    return requiredMessages[field.name];
  }

  if (field.type === "email" && !emailPattern.test(value)) {
    return "올바른 이메일 주소를 입력해 주세요.";
  }

  return "";
};

const setFieldError = (field, message) => {
  const errorMessage = field.closest(".form__group").querySelector(".form__error");
  errorMessage.textContent = message;
  field.setAttribute("aria-invalid", String(Boolean(message)));
};

formFields.forEach((field) => {
  field.addEventListener("input", () => {
    successMessage.textContent = "";
    if (hasAttemptedSubmit) {
      setFieldError(field, getFieldError(field));
    }
  });
});

contactForm.addEventListener("submit", (event) => {
  event.preventDefault();
  hasAttemptedSubmit = true;

  let firstInvalidField = null;
  formFields.forEach((field) => {
    const error = getFieldError(field);
    setFieldError(field, error);
    if (error && !firstInvalidField) {
      firstInvalidField = field;
    }
  });

  if (firstInvalidField) {
    firstInvalidField.focus();
    return;
  }

  successMessage.textContent = "입력 내용을 확인했습니다. 감사합니다!";
});

const projectsList = document.querySelector(".projects__list");
const projectControls = document.querySelector(".projects__controls");
const projectSearch = document.querySelector(".project-search__input");
const projectFilters = document.querySelector(".project-filters");
const retryProjectsButton = document.querySelector(".projects__retry");
const githubReposUrl = "https://api.github.com/users/Rosalia0416/repos?sort=updated&per_page=100";
let allRepositories = [];
let selectedLanguage = "all";

const showProjectStatus = (message) => {
  const status = document.createElement("p");
  status.className = "projects__status";
  status.textContent = message;
  projectsList.replaceChildren(status);
};

const createProjectFilter = (language, label) => {
  const button = document.createElement("button");
  button.className = "project-filter";
  button.type = "button";
  button.dataset.language = language;
  button.setAttribute("aria-pressed", String(language === selectedLanguage));
  button.textContent = label;
  return button;
};

const renderProjectFilters = () => {
  const languages = [...new Set(allRepositories.map((repository) => repository.language).filter(Boolean))].sort();
  const buttons = [
    createProjectFilter("all", "전체"),
    ...languages.map((language) => createProjectFilter(language, language)),
  ];

  projectFilters.replaceChildren(...buttons);
  projectFilters.hidden = languages.length === 0;
};

const renderFilteredProjects = () => {
  const searchTerm = projectSearch.value.trim().toLowerCase();
  const visibleRepositories = allRepositories.filter((repository) => {
    const matchesLanguage = selectedLanguage === "all" || repository.language === selectedLanguage;
    const searchableText = `${repository.name} ${repository.description || ""}`.toLowerCase();
    return matchesLanguage && searchableText.includes(searchTerm);
  });

  if (visibleRepositories.length === 0) {
    showProjectStatus(searchTerm
      ? "검색 결과가 없습니다."
      : selectedLanguage === "all"
        ? "표시할 프로젝트가 없습니다."
        : "이 언어의 프로젝트가 없습니다.");
    return;
  }

  projectsList.innerHTML = visibleRepositories.map(createProjectCard).join("");
};

projectSearch.addEventListener("input", renderFilteredProjects);

const escapeHtml = (value) => String(value).replace(/[&<>"']/g, (character) => ({
  "&": "&amp;",
  "<": "&lt;",
  ">": "&gt;",
  "\"": "&quot;",
  "'": "&#39;",
})[character]);

const createProjectCard = ({
  name = "",
  description,
  language,
  stargazers_count: stars = 0,
  owner = {},
}) => {
  const { login: ownerLogin = "" } = owner || {};
  const repositoryUrl = `https://github.com/${encodeURIComponent(String(ownerLogin))}/${encodeURIComponent(String(name))}`;

  return `
    <article class="project-card">
      <h3 class="project-card__title">
        <a class="project-card__link" href="${escapeHtml(repositoryUrl)}" target="_blank" rel="noopener noreferrer">${escapeHtml(name)}</a>
      </h3>
      <p class="project-card__desc">${escapeHtml(description || "설명이 없는 프로젝트입니다.")}</p>
      <p class="project-card__meta">${language ? `${escapeHtml(language)} · ` : ""}⭐ ${escapeHtml(stars)}</p>
    </article>
  `;
};

projectFilters.addEventListener("click", (event) => {
  const filterButton = event.target.closest(".project-filter");
  if (!filterButton) {
    return;
  }

  selectedLanguage = filterButton.dataset.language;
  projectFilters.querySelectorAll(".project-filter").forEach((button) => {
    button.setAttribute("aria-pressed", String(button === filterButton));
  });
  renderFilteredProjects();
});

const loadProjects = async () => {
  projectsList.setAttribute("aria-busy", "true");
  showProjectStatus("프로젝트를 불러오는 중...");
  projectControls.hidden = true;
  retryProjectsButton.hidden = true;

  try {
    const response = await fetch(githubReposUrl, {
      headers: { Accept: "application/vnd.github+json" },
    });

    if (!response.ok) {
      throw new Error(`GitHub API 요청 실패: ${response.status}`);
    }

    const repositories = await response.json();
    if (!Array.isArray(repositories)) {
      throw new Error("GitHub API 응답 형식이 올바르지 않습니다.");
    }

    if (repositories.length === 0) {
      allRepositories = [];
      projectFilters.replaceChildren();
      showProjectStatus("표시할 프로젝트가 없습니다.");
      projectsList.setAttribute("aria-busy", "false");
      return;
    }

    allRepositories = repositories;
    selectedLanguage = "all";
    renderProjectFilters();
    projectControls.hidden = false;
    renderFilteredProjects();
    projectsList.setAttribute("aria-busy", "false");
  } catch (error) {
    console.error("GitHub 프로젝트를 불러오지 못했습니다.", error);
    showProjectStatus("프로젝트를 불러올 수 없습니다. 잠시 후 다시 시도해 주세요.");
    projectsList.setAttribute("aria-busy", "false");
    retryProjectsButton.hidden = false;
  }
};

retryProjectsButton.addEventListener("click", loadProjects);
loadProjects();