// Creates or updates the agents in agents.json through LibreChat's API, shares them with every user,
// and prints the router's id. Runs inside the librechat container (see ./import).
import { readFile } from 'node:fs/promises';

const dir = '/work-stack/agents';
const base = 'http://127.0.0.1:3080/api';
const { ADMIN_EMAIL, ADMIN_PASSWORD } = process.env;

async function call(method, path, token, body) {
  const res = await fetch(base + path, {
    method,
    headers: {
      'Content-Type': 'application/json',
      // LibreChat turns away (and counts against the account) requests whose user agent isn't a browser's.
      'User-Agent': 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0 Safari/537.36 work-stack-import',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  const text = await res.text();
  if (!res.ok) throw new Error(`${method} ${path}: ${res.status} ${text.slice(0, 300)}`);
  return text ? JSON.parse(text) : {};
}

const fill = (text) =>
  text.replace(/\{\{(PLANE_URL|PLANE_WORKSPACE_SLUG)\}\}/g, (_, name) => process.env[name] || `<${name}>`);

const { token } = await call('POST', '/auth/login', null, { email: ADMIN_EMAIL, password: ADMIN_PASSWORD });
const specs = JSON.parse(await readFile(`${dir}/agents.json`, 'utf8'));
const existing = (await call('GET', '/agents?limit=100', token)).data ?? [];
const ids = {};

for (const spec of specs) {
  const body = {
    name: spec.name,
    description: spec.description,
    instructions: fill(await readFile(`${dir}/${spec.instructions}`, 'utf8')),
    provider: 'Local',
    model: 'local',
    tools: spec.tools,
    ...(spec.subagents && {
      subagents: { enabled: true, allowSelf: false, agent_ids: spec.subagents.map((key) => ids[key]) },
    }),
  };
  const found = existing.find((a) => a.name === spec.name);
  const agent = found
    ? await call('PATCH', `/agents/${found.id}`, token, body)
    : await call('POST', '/agents', token, body);
  await call('PUT', `/permissions/agent/${agent._id}`, token, {
    updated: [],
    removed: [],
    public: true,
    publicAccessRoleId: 'agent_viewer',
  });
  ids[spec.key] = agent.id;
  console.error(`${found ? 'updated' : 'created'} ${spec.name}`);
}

console.log(ids.router);
