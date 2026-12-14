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

// onclick 속성 대신 addEventListener를 쓰는 이유:
// - HTML(구조)과 JS(동작)를 분리해 유지보수가 쉽다.
// - 같은 요소에 핸들러를 여러 개 붙여도 서로 덮어쓰지 않는다.
// - passive 같은 옵션을 줄 수 있고, 부모에 한 번만 등록하는 이벤트 위임이 가능하다.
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

// 프로젝트 목록의 상태를 한 객체에 모은다.
// - 화면이 어떤 값에 따라 그려지는지 이 객체만 보면 알 수 있다.
// - 값은 setState로만 바꾸므로 변경 지점이 한 곳이고, 추적과 디버깅이 쉽다.
const state = {
  status: "idle", // "idle" | "loading" | "ready" | "error"
  repositories: [],
  selectedLanguage: "all",
  searchTerm: "",
};

// 리렌더 제어:
// - 실제로 값이 바뀐 키만 골라내고, 바뀐 것이 없으면 render를 호출하지 않는다.
//   예) 검색어 끝에 공백만 추가하면 trim 결과가 같아서 다시 그리지 않는다.
// - 여러 값을 한 번에 넘기면 render는 한 번만 실행된다.
const setState = (changes) => {
  const changedKeys = Object.keys(changes).filter((key) => state[key] !== changes[key]);
  if (changedKeys.length === 0) {
    return;
  }

  Object.assign(state, changes);
  render(changedKeys);
};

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
  button.setAttribute("aria-pressed", String(language === state.selectedLanguage));
  button.textContent = label;
  return button;
};

const renderProjectFilters = () => {
  const languages = [...new Set(state.repositories.map((repository) => repository.language).filter(Boolean))].sort();
  const buttons = [
    createProjectFilter("all", "전체"),
    ...languages.map((language) => createProjectFilter(language, language)),
  ];

  projectFilters.replaceChildren(...buttons);
  projectFilters.hidden = languages.length === 0;
};

const updateSelectedFilter = () => {
  projectFilters.querySelectorAll(".project-filter").forEach((button) => {
    button.setAttribute("aria-pressed", String(button.dataset.language === state.selectedLanguage));
  });
};

const renderFilteredProjects = () => {
  const { repositories, selectedLanguage, searchTerm } = state;
  const visibleRepositories = repositories.filter((repository) => {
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

// state를 화면에 반영하는 유일한 함수. 바뀐 키에 따라 필요한 부분만 다시 그린다.
const render = (changedKeys) => {
  const { status, repositories } = state;

  projectsList.setAttribute("aria-busy", String(status === "loading"));
  projectControls.hidden = !(status === "ready" && repositories.length > 0);
  retryProjectsButton.hidden = status !== "error";

  // 필터 버튼 목록은 저장소 데이터가 바뀔 때만 새로 만든다.
  // 언어 선택만 바뀌었으면 버튼은 그대로 두고 눌림 상태만 갱신한다.
  if (changedKeys.includes("repositories")) {
    renderProjectFilters();
  } else if (changedKeys.includes("selectedLanguage")) {
    updateSelectedFilter();
  }

  if (status === "loading") {
    showProjectStatus("프로젝트를 불러오는 중...");
  } else if (status === "error") {
    showProjectStatus("프로젝트를 불러올 수 없습니다. 잠시 후 다시 시도해 주세요.");
  } else if (status === "ready") {
    renderFilteredProjects();
  }
};

projectSearch.addEventListener("input", () => {
  setState({ searchTerm: projectSearch.value.trim().toLowerCase() });
});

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

// 이벤트 위임: 필터 버튼은 불러온 데이터에 따라 다시 만들어지므로
// 버튼마다 리스너를 붙이지 않고 부모(projectFilters)에 한 번만 등록한다.
// 버튼을 새로 그려도 리스너를 다시 달 필요가 없고, 중복 등록도 생기지 않는다.
projectFilters.addEventListener("click", (event) => {
  const filterButton = event.target.closest(".project-filter");
  if (!filterButton) {
    return;
  }

  setState({ selectedLanguage: filterButton.dataset.language });
});

const loadProjects = async () => {
  setState({ status: "loading" });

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

    // 여러 상태를 한 번에 바꾸므로 render는 한 번만 실행된다.
    // 검색어는 브라우저가 입력값을 복원했을 수도 있어 입력창 값에서 다시 읽는다.
    setState({
      status: "ready",
      repositories,
      selectedLanguage: "all",
      searchTerm: projectSearch.value.trim().toLowerCase(),
    });
  } catch (error) {
    console.error("GitHub 프로젝트를 불러오지 못했습니다.", error);
    setState({ status: "error" });
  }
};

retryProjectsButton.addEventListener("click", loadProjects);
loadProjects();
