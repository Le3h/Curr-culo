const state = {
  resume: null
};

const elements = {
  avatar: document.querySelector("#avatar"),
  name: document.querySelector("#name"),
  role: document.querySelector("#role"),
  email: document.querySelector("#email"),
  phone: document.querySelector("#phone"),
  location: document.querySelector("#location"),
  linkedin: document.querySelector("#linkedin"),
  github: document.querySelector("#github"),
  summary: document.querySelector("#summary"),
  skills: document.querySelector("#skills"),
  experience: document.querySelector("#experience"),
  education: document.querySelector("#education"),
  projects: document.querySelector("#projects"),
  editor: document.querySelector("#editor"),
  form: document.querySelector("#resume-form"),
  status: document.querySelector("#status"),
  toggleEditor: document.querySelector("#toggle-editor"),
  closeEditor: document.querySelector("#close-editor")
};

function initials(name) {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map(part => part[0])
    .join("")
    .toUpperCase();
}

function externalUrl(value) {
  if (!value) return "#";
  return value.startsWith("http") ? value : `https://${value}`;
}

function clearNode(node) {
  while (node.firstChild) {
    node.removeChild(node.firstChild);
  }
}

function renderList(container, items, renderItem) {
  clearNode(container);
  items.forEach(item => container.appendChild(renderItem(item)));
}

function textElement(tag, text, className) {
  const element = document.createElement(tag);
  if (className) element.className = className;
  element.textContent = text;
  return element;
}

function renderResume(resume) {
  elements.avatar.textContent = initials(resume.name);
  elements.name.textContent = resume.name;
  elements.role.textContent = resume.role;
  elements.email.textContent = resume.email;
  elements.email.href = `mailto:${resume.email}`;
  elements.phone.textContent = resume.phone;
  elements.phone.href = `tel:${resume.phone}`;
  elements.location.textContent = resume.location;
  elements.linkedin.textContent = resume.linkedin;
  elements.linkedin.href = externalUrl(resume.linkedin);
  elements.github.textContent = resume.github;
  elements.github.href = externalUrl(resume.github);
  elements.summary.textContent = resume.summary;

  renderList(elements.skills, resume.skills, skill => {
    const item = document.createElement("span");
    item.className = "skill";
    item.textContent = skill;
    return item;
  });

  renderList(elements.experience, resume.experience, job => {
    const item = document.createElement("article");
    item.className = "timeline-item";
    item.append(
      textElement("h3", `${job.position} - ${job.company}`),
      textElement("span", job.period, "meta"),
      textElement("p", job.description)
    );
    return item;
  });

  renderList(elements.education, resume.education, education => {
    const item = document.createElement("article");
    item.className = "timeline-item";
    item.append(
      textElement("h3", education.course),
      textElement("span", `${education.school} - ${education.period}`, "meta")
    );
    return item;
  });

  renderList(elements.projects, resume.projects, project => {
    const item = document.createElement("article");
    item.className = "project";
    const link = textElement("a", project.link);
    link.href = externalUrl(project.link);
    link.target = "_blank";
    link.rel = "noreferrer";
    item.append(
      textElement("h3", project.name),
      textElement("p", project.description),
      link
    );
    return item;
  });
}

function fillForm(resume) {
  elements.form.elements.name.value = resume.name;
  elements.form.elements.role.value = resume.role;
  elements.form.elements.email.value = resume.email;
  elements.form.elements.phone.value = resume.phone;
  elements.form.elements.location.value = resume.location;
  elements.form.elements.linkedin.value = resume.linkedin;
  elements.form.elements.github.value = resume.github;
  elements.form.elements.summary.value = resume.summary;
  elements.form.elements.skills.value = resume.skills.join(", ");
}

function resumeFromForm() {
  return {
    ...state.resume,
    name: elements.form.elements.name.value,
    role: elements.form.elements.role.value,
    email: elements.form.elements.email.value,
    phone: elements.form.elements.phone.value,
    location: elements.form.elements.location.value,
    linkedin: elements.form.elements.linkedin.value,
    github: elements.form.elements.github.value,
    summary: elements.form.elements.summary.value,
    skills: elements.form.elements.skills.value.split(",").map(skill => skill.trim()).filter(Boolean)
  };
}

async function loadResume() {
  const response = await fetch("/api/resume");
  if (!response.ok) throw new Error("Nao foi possivel carregar o curriculo.");
  state.resume = await response.json();
  renderResume(state.resume);
  fillForm(state.resume);
}

async function saveResume(event) {
  event.preventDefault();
  elements.status.textContent = "Salvando...";

  const response = await fetch("/api/resume", {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(resumeFromForm())
  });

  const data = await response.json();
  if (!response.ok) {
    elements.status.textContent = data.error || "Erro ao salvar.";
    return;
  }

  state.resume = data;
  renderResume(state.resume);
  fillForm(state.resume);
  elements.editor.classList.remove("open");
  elements.status.textContent = "Curriculo salvo.";
}

elements.toggleEditor.addEventListener("click", () => {
  elements.editor.classList.add("open");
});

elements.closeEditor.addEventListener("click", () => {
  elements.editor.classList.remove("open");
});

elements.form.addEventListener("submit", saveResume);

loadResume().catch(error => {
  elements.status.textContent = error.message;
});
