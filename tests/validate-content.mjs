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
  const quizPrompts = quiz.questions.map(q => String(Array.isArray(q) ? q[0] : "").trim().toLocaleLowerCase("fr"));
  assert.equal(new Set(quizPrompts).size, quizPrompts.length, `Énoncés dupliqués dans le quiz ${quiz.id}`);
  for (const q of quiz.questions) {
    questionCount++;
    assert.ok(Array.isArray(q) && q.length === 5, `Chaque question de ${quiz.id} doit contenir un énoncé, une réponse et trois distracteurs`);
    const options = q.slice(1,5);
    assert.equal(new Set(options).size, 4, `Options dupliquées dans ${quiz.id}`);
    assert.ok(typeof q[0] === "string" && q[0].trim(), `Énoncé vide dans ${quiz.id}`);
    assert.ok(typeof q[1] === "string" && q[1].trim(), `Réponse attendue vide dans ${quiz.id}`);
    assert.ok(options.every(value => typeof value === "string" && value.trim()), `Choix vide dans ${quiz.id}`);
  }
}
assert.ok(report.quizzes.some(q => q.id === "onu"), "Quiz ONU absent");
const qjs = fs.readFileSync("questions.js", "utf8");
const qctx = {window:{}};
vm.createContext(qctx);
vm.runInContext(qjs, qctx);
const local = qctx.window.LOCAL_QUESTIONS;
assert.equal(local.length, 152, "La banque locale doit contenir 152 questions");
const localTexts = local.map(q => String(q.question || "").trim().toLocaleLowerCase("fr"));
assert.equal(new Set(localTexts).size, local.length, "Énoncés locaux dupliqués");
for (const q of local) {
  assert.ok(typeof q.question === "string" && q.question.trim(), `Énoncé local vide : ${q.id}`);
  assert.ok(typeof q.matiere === "string" && q.matiere.trim(), `Matière locale absente : ${q.id}`);
  assert.ok(typeof q.theme === "string" && q.theme.trim(), `Thème local absent : ${q.id}`);
  assert.ok(Array.isArray(q.options) && q.options.length === 4, `Une question locale doit proposer exactement quatre choix : ${q.id}`);
  assert.ok(q.options.every(v => typeof v === "string" && v.trim()), `Choix vide ou invalide : ${q.id}`);
  assert.equal(new Set(q.options.map(v => v.trim().toLocaleLowerCase("fr"))).size, q.options.length, `Choix dupliqués : ${q.id}`);
  const answerIsIndex = Number.isInteger(q.bonne_reponse) && q.bonne_reponse >= 0 && q.bonne_reponse < q.options.length;
  const answerIsText = typeof q.bonne_reponse === "string" && q.options.filter(v => v.trim() === q.bonne_reponse.trim()).length === 1;
  assert.ok(answerIsIndex || answerIsText, `Bonne réponse locale absente ou ambiguë : ${q.id}`);
  assert.ok(typeof q.explication === "string" && q.explication.trim().length >= 20, `Explication pédagogique absente ou trop courte : ${q.id}`);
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
for (const action of ["register", "login", "save_result", "my_results", "logout", "admin_stats"]) {
  assert.ok(mainHtml.includes('"'+action+'"') || mainHtml.includes("action:"+action), `Action portail absente du frontend : ${action}`);
}
assert.ok(mainHtml.includes("niakhene_student"), "Persistance de session élève absente");
assert.ok(mainHtml.includes("quizDetails"), "Détails de réponses du quiz non collectés");
const resourcesHtml = html;
assert.ok(resourcesHtml.includes('rel="manifest"'), "Manifeste PWA non référencé dans ressources.html");
assert.ok(resourcesHtml.includes("service-worker.js"), "Service worker non enregistré dans ressources.html");
const manifest = JSON.parse(fs.readFileSync("manifest.webmanifest", "utf8"));
assert.equal(manifest.start_url, "./index.html", "Point d'entrée PWA incorrect");
assert.ok(manifest.icons?.some(icon => icon.src === "./icon.svg"), "Icône PWA absente");
const worker = fs.readFileSync("service-worker.js", "utf8");
assert.doesNotThrow(() => new vm.Script(worker), "Syntaxe du service worker invalide");
assert.ok(worker.includes("niakhene-hg-v2"), "Version du cache PWA non actualisée");
assert.ok(worker.includes('cache: "reload"'), "Installation PWA ne force pas le rechargement des ressources");
for (const asset of ["index.html", "ressources.html", "questions.js", "manifest.webmanifest", "icon.svg"]) {
  assert.ok(fs.existsSync(asset), `Ressource PWA manquante : ${asset}`);
}
const localIds = local.map(q => q.id);
assert.equal(new Set(localIds).size, local.length, "Identifiants de questions locales dupliqués");
console.log(JSON.stringify({status:"ok",lessons:report.lessons.length,fiches:report.fiches.length,quizzes:report.quizzes.length,quizQuestions:questionCount,localQuestions:local.length,timelines:report.timelines.length}, null, 2));
