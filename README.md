# Work Stack

Companion repository for the IAAI-27 experience report *Create Your Own Work Stack: Deploying Self-Hosted AI and
Tooling in a Tech Startup* (Bazaz, Amjad, Subhani, Bazaz, Aamir; Grayhat Developers).

The paper's "version 2" is a single LibreChat deployment where the local model, the connections to Outline, Plane
and ERPNext, and the agents are configured once for everyone. This repository is that setup, ready to run with
Docker.

```mermaid
flowchart LR
  user([Employee]) --> lc[LibreChat]
  lc --> router{{Router agent}}
  router --> oa[Outline agent] --> outline[(Outline)]
  router --> pa[Plane agent] --> plane[(Plane)]
  router --> ea[ERPNext agent] --> erp[(ERPNext)]
  lc -. all agents run on .-> llama[Local model<br/>llama.cpp behind LiteLLM]
```

The agents reach each tool through an MCP (Model Context Protocol) server. Each person signs in to each tool as
themselves, so the model only sees what that person can see.

## What's here

| In the paper | In this repository |
| --- | --- |
| Version 2: LibreChat with the tool connections preconfigured | `librechat.yaml` |
| Tool-specific agents and the routing agent | `agents/` |
| Local model on llama.cpp behind LiteLLM | `docker-compose.yml`, `litellm.yaml` |
| Interview questions, both rounds | [`docs/interview-guide.md`](docs/interview-guide.md) |
| Feedback questionnaire, both rounds | [`docs/feedback-form.md`](docs/feedback-form.md) |

Outline, Plane and ERPNext are not included; install them with their own guides or use ones you already run.

## Running it

You need Linux, Docker with the NVIDIA Container Toolkit, and a GPU with 16 GB of memory.

```sh
./setup                                # writes .env with fresh secrets
$EDITOR .env                           # set your tools' URLs and your time zone
docker compose --profile plane up -d   # leave out --profile plane if you don't use Plane
```

1. Open http://localhost:3080 and create an account. The first account becomes the admin.
2. Run `./agents/import` with that account's email and password. It creates the agents, shares them with every
   user, and makes the router the default for everyone.

## Connecting your tools

| Tool | Install guide | What it needs |
| --- | --- | --- |
| Outline | [docs.getoutline.com](https://docs.getoutline.com/s/hosting) | Nothing extra |
| Plane | [developers.plane.so](https://developers.plane.so/self-hosting/overview) | A personal access token per user |
| ERPNext | [frappe_docker](https://github.com/frappe/frappe_docker) | [Frappe Assistant Core](https://github.com/buildswithpaul/Frappe_Assistant_Core) and an OAuth client |
| Authentik (optional) | [goauthentik.io](https://docs.goauthentik.io/install-config/install/docker-compose/) | An OpenID provider |

Redirect URIs, with `LIBRECHAT_URL` from `.env`:

- ERPNext OAuth client: `<LIBRECHAT_URL>/api/mcp/erpnext/oauth/callback`
- Authentik provider: `<LIBRECHAT_URL>/oauth/openid/callback`

## Not included

- A one-click deployment of the whole stack, tools included. The paper lists this as future work.

## Citing

```bibtex
@inproceedings{bazaz2027workstack,
  title     = {Create Your Own Work Stack: Deploying Self-Hosted AI and Tooling in a Tech Startup},
  author    = {Bazaz, Saad Ahmed and Amjad, Talha and Subhani, Abdurrehman and Bazaz, Sohaib Ahmed and Aamir, Abdullah},
  booktitle = {Proceedings of the AAAI Conference on Artificial Intelligence (IAAI-27)},
  year      = {2027}
}
```

## License

MIT.
