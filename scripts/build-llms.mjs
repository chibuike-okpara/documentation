// Rebuilds llms.txt and llms-full.txt from the pages in docs.json, so AI assistants read the
// same thing people do. Run it after changing any page:  node scripts/build-llms.mjs
import fs from "node:fs";

const BASE = "https://docs.modempay.com/";
const INTRO =
  "> Modem Pay is a payments API for The Gambia. Accept Wave, Afrimoney, QMoney, APS, Yonna and card payments, send payouts to mobile money and any Gambian bank, split revenue with partners, and send invoices. REST API at https://api.modempay.com/v1, authenticated with `Authorization: Bearer sk_...`. SDKs: modem-pay (npm), modempay (pip), modempay/modempay-php (Composer).";

const { navigation } = JSON.parse(fs.readFileSync("docs.json", "utf8"));

const unquote = (v = "") => v.trim().replace(/^(["'])([\s\S]*)\1$/, "$2");
const read = (page) => {
  const raw = fs.readFileSync(`${page}.mdx`, "utf8").replace(/\r\n/g, "\n");
  const [, front, body] = raw.match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/);
  const field = (name) => unquote(front.match(new RegExp(`^${name}:(.*)$`, "m"))?.[1]);
  return { title: field("title"), description: field("description"), body: body.trim() };
};

const index = ["# Modem Pay", "", INTRO];
const full = ["# Modem Pay documentation"];

for (const tab of navigation.tabs) {
  if (tab.openapi) continue;
  for (const group of tab.groups) {
    index.push("", `## ${tab.tab === "Guides" ? group.group : `${tab.tab}: ${group.group}`}`, "");
    for (const page of group.pages) {
      const { title, description, body } = read(page);
      index.push(`- [${title}](${BASE}${page})${description ? `: ${description}` : ""}`);
      full.push("", `# ${title}`, `Source: ${BASE}${page}`, "", ...(description ? [description, ""] : []), body);
    }
  }
}

fs.writeFileSync("llms.txt", `${index.join("\n")}\n`);
fs.writeFileSync("llms-full.txt", `${full.join("\n")}\n`);
