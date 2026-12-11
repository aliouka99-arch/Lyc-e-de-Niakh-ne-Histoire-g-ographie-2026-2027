import fs from "node:fs";
import vm from "node:vm";
import assert from "node:assert/strict";

const html = fs.readFileSync("ressources.html", "utf8");
const scriptStart = html.indexOf("<script>");
const scriptEnd = html.indexOf("</script>", scriptStart);
assert.ok(scriptStart >= 0 && scriptEnd > scriptStart, "Script de la page ressources absent");
let appScript = html.slice(scriptStart + 8, scriptEnd);
const eventStart = appScript.indexOf('document.addEventListener("click"');
assert.ok(eventStart > 0, "Gestionnaire d'interaction introuvable");
appScript = appScript.slice(0, eventStart);
const context = { document: { getElementById: () => ({}) }, console, Math };
vm.createContext(context);
const report = vm.runInContext(appScript + `
  ({
    lessons: L.map(x => x.id),
    fiches: Object.keys(FICHES),
    quizzes: M.map(m => ({id:m.id, questions:m.qs})),
    timelines: Object.keys(FR)
  })
`, context);

assert.equal(report.lessons.length, 37, "Le programme doit contenir 37 leçons");
assert.equal(new Set(report.lessons).size, 37, "Identifiants de leçons dupliqués");
assert.equal(report.fiches.length, 37, "Chaque leçon doit avoir une fiche");
for (const id of report.lessons) assert.ok(report.fiches.includes(id), `Fiche manquante : ${id}`);
assert.ok(report.quizzes.length >= 15, "Les séries de quiz attendues sont absentes");
let questionCount = 0;
for (const quiz of report.quizzes) {
  assert.ok(quiz.questions.length > 0, `Quiz vide : ${quiz.id}`);
  for (const q of quiz.questions) {
    questionCount++;
    assert.ok(Array.isArray(q) && q.length >= 5, `Question mal formée dans ${quiz.id}`);
    const options = q.slice(1,5);
    assert.equal(new Set(options).size, 4, `Options dupliquées dans ${quiz.id}`);
    assert.ok(options.includes(q[1]), `Réponse attendue absente des options dans ${quiz.id}`);
  }
}
assert.ok(report.quizzes.some(q => q.id === "onu"), "Quiz ONU absent");
const qjs = fs.readFileSync("questions.js", "utf8");
const qctx = {window:{}};
vm.createContext(qctx);
vm.runInContext(qjs, qctx);
const local = qctx.window.LOCAL_QUESTIONS;
assert.equal(local.length, 116, "La banque locale doit contenir 116 questions");
for (const q of local) {
  assert.ok(Array.isArray(q.options) && q.options.length >= 2, `Options locales invalides : ${q.id}`);
  assert.ok((Number.isInteger(q.bonne_reponse) && q.bonne_reponse >= 0 && q.bonne_reponse < q.options.length) || q.options.includes(q.bonne_reponse), `Bonne réponse locale invalide : ${q.id}`);
}
// Contrôle syntaxique de l'application principale et des ressources installables.
const mainHtml = fs.readFileSync("index.html", "utf8");
const inlineScripts = [];
let scan = 0;
while ((scan = mainHtml.indexOf("<script", scan)) >= 0) {
  const openEnd = mainHtml.indexOf(">", scan);
  const close = mainHtml.indexOf("</script>", openEnd);
  if (openEnd < 0 || close < 0) break;
  const tag = mainHtml.slice(scan, openEnd);
  if (!tag.includes("src=")) inlineScripts.push(mainHtml.slice(openEnd + 1, close));
  scan = close + 9;
}
assert.ok(inlineScripts.length > 0, "Script de l'application principale absent");
for (const [i, code] of inlineScripts.entries()) {
  assert.doesNotThrow(() => new vm.Script(code), `Syntaxe JavaScript invalide dans index.html (script ${i + 1})`);
}
assert.ok(mainHtml.includes('rel="manifest"'), "Manifeste PWA non référencé dans index.html");
assert.ok(mainHtml.includes("service-worker.js"), "Service worker non enregistré dans index.html");
const resourcesHtml = html;
assert.ok(resourcesHtml.includes('rel="manifest"'), "Manifeste PWA non référencé dans ressources.html");
assert.ok(resourcesHtml.includes("service-worker.js"), "Service worker non enregistré dans ressources.html");
const manifest = JSON.parse(fs.readFileSync("manifest.webmanifest", "utf8"));
assert.equal(manifest.start_url, "./index.html", "Point d'entrée PWA incorrect");
assert.ok(manifest.icons?.some(icon => icon.src === "./icon.svg"), "Icône PWA absente");
const worker = fs.readFileSync("service-worker.js", "utf8");
assert.doesNotThrow(() => new vm.Script(worker), "Syntaxe du service worker invalide");
for (const asset of ["index.html", "ressources.html", "questions.js", "manifest.webmanifest", "icon.svg"]) {
  assert.ok(fs.existsSync(asset), `Ressource PWA manquante : ${asset}`);
}
const localIds = local.map(q => q.id);
assert.equal(new Set(localIds).size, local.length, "Identifiants de questions locales dupliqués");
console.log(JSON.stringify({status:"ok",lessons:report.lessons.length,fiches:report.fiches.length,quizzes:report.quizzes.length,quizQuestions:questionCount,localQuestions:local.length,timelines:report.timelines.length}, null, 2));
