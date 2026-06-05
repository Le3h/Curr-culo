const http = require("http");
const fs = require("fs/promises");
const path = require("path");

const PORT = process.env.PORT || 3000;
const HOST = process.env.HOST || "127.0.0.1";
const PUBLIC_DIR = path.join(__dirname, "public");
const DATA_FILE = path.join(__dirname, "data", "resume.json");

const mimeTypes = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg"
};

function send(res, status, body, contentType = "application/json; charset=utf-8") {
  res.writeHead(status, { "Content-Type": contentType });
  res.end(body);
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    let body = "";
    req.on("data", chunk => {
      body += chunk;
      if (body.length > 1_000_000) {
        req.destroy();
        reject(new Error("Payload muito grande."));
      }
    });
    req.on("end", () => resolve(body));
    req.on("error", reject);
  });
}

function normalizeResume(input) {
  const asText = value => String(value || "").trim();
  const asList = value => Array.isArray(value) ? value.map(asText).filter(Boolean) : [];
  const asEntries = value => Array.isArray(value) ? value.map(item => ({ ...item })) : [];

  return {
    name: asText(input.name),
    role: asText(input.role),
    location: asText(input.location),
    email: asText(input.email),
    phone: asText(input.phone),
    linkedin: asText(input.linkedin),
    github: asText(input.github),
    summary: asText(input.summary),
    skills: asList(input.skills),
    experience: asEntries(input.experience).map(item => ({
      company: asText(item.company),
      position: asText(item.position),
      period: asText(item.period),
      description: asText(item.description)
    })),
    education: asEntries(input.education).map(item => ({
      school: asText(item.school),
      course: asText(item.course),
      period: asText(item.period)
    })),
    projects: asEntries(input.projects).map(item => ({
      name: asText(item.name),
      description: asText(item.description),
      link: asText(item.link)
    }))
  };
}

async function handleApi(req, res) {
  if (req.method === "GET" && req.url === "/api/resume") {
    const data = await fs.readFile(DATA_FILE, "utf8");
    return send(res, 200, data);
  }

  if (req.method === "PUT" && req.url === "/api/resume") {
    const body = await readBody(req);
    const parsed = JSON.parse(body);
    const resume = normalizeResume(parsed);

    if (!resume.name || !resume.role || !resume.email) {
      return send(res, 400, JSON.stringify({
        error: "Nome, cargo e email sao obrigatorios."
      }));
    }

    await fs.writeFile(DATA_FILE, JSON.stringify(resume, null, 2));
    return send(res, 200, JSON.stringify(resume));
  }

  return send(res, 404, JSON.stringify({ error: "Rota nao encontrada." }));
}

async function serveStatic(req, res) {
  const requestedPath = req.url === "/" ? "/index.html" : decodeURIComponent(req.url);
  const filePath = path.normalize(path.join(PUBLIC_DIR, requestedPath));

  if (!filePath.startsWith(PUBLIC_DIR)) {
    return send(res, 403, "Acesso negado.", "text/plain; charset=utf-8");
  }

  try {
    const file = await fs.readFile(filePath);
    const extension = path.extname(filePath);
    send(res, 200, file, mimeTypes[extension] || "application/octet-stream");
  } catch (error) {
    send(res, 404, "Pagina nao encontrada.", "text/plain; charset=utf-8");
  }
}

const server = http.createServer(async (req, res) => {
  try {
    if (req.url.startsWith("/api/")) {
      await handleApi(req, res);
      return;
    }

    await serveStatic(req, res);
  } catch (error) {
    send(res, 500, JSON.stringify({ error: error.message || "Erro interno." }));
  }
});

server.listen(PORT, HOST, () => {
  console.log(`Curriculo full stack rodando em http://localhost:${PORT}`);
});
