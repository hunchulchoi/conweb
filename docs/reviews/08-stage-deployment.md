# Stage deployment review record

Date: 2026-11-02. Scope: stage deployment documentation and evidence for the
initial live deployment. Claude's independent, read-only review is preserved at
`/tmp/conweb-deployment-claude-review.md`; it reviewed the deployment files
without edits, server access, builds, or tests and issued a conditional GO
pending host and Portainer checks. Root's operational verification below is
separate from that code review. Claude's final read-only follow-up returned GO
with no remaining blockers, confirmed the M1/M3 fixes and dedicated runner
label, and treated M2, M4, and L1-L7/L9 as non-blocking. The final review is
preserved at `/tmp/conweb-deployment-claude-final.md`.

## Review findings and resolution

- **H1, runner trust boundary:** Root verified that the active `conweb-stage-host` runner is repository-scoped, with its dedicated host label.
- **H2, image host:** Root verified that Portainer endpoint 3 is the local Docker socket used by the host deployment.
- **M1, runtime build fallback:** Terra removed `build:` from the stage runtime Compose configuration; it uses the prebuilt local image with no build or pull.
- **M3, image identity:** The deploy now checks the actual running image ID in addition to the image tag and reported version/revision.
- **M2, moving `main` ref:** Portainer may fetch Compose from a newer `main` commit after the stale-commit check. This race is documented; a release tag pins the Compose ref.

## Initial verification snapshot (2026-11-02)

The first actual push to `main` succeeded in [Forgejo Actions run
1](https://forgejo.dgst.me/choihunchul/conweb/actions/runs/1). Commit
`15e733bc56209811287823ddbc69a96c6bf212d5` was deployed to
[https://conweb.devfor.link](https://conweb.devfor.link) as initial main image
`conweb:sha-15e733bc5620-stage` in `conweb-web-1`. Portainer Git stack `conweb`
is ID `60` on endpoint `3`; the initial `/version.json` reported `stage` and
the matching full SHA.

The Docker Node 22 build passed 42/42 tests. The non-root read-only runtime,
health/version endpoints, SPA routes, and hashed-asset caching passed preflight.
Public HTTPS checks returned 200 for `/`, `/privacy`, `/terms`, `/healthz`,
`/version.json`, JavaScript and CSS assets, hero media, and the WOFF2 font;
`/version.json` matched the deployed revision, hashed assets had immutable
caching, and a missing asset returned 404. Cloudflare ingress preserved 41
existing rules and appended `conweb`; DNS uses the existing tunnel. Portainer
environment tag `1`, repository topics (`conweb`, `stage`, `frontend`, `react`,
`medical-consulting`), and stack/container labels (`app=conweb`,
`environment=stage`) were verified.

## Remaining limits

The `main` Compose-ref race remains as described above. Prior browser
limitations remain unchanged, and the inquiry form is still a memory-only demo
with no API submission or persistence. Release-tag deployment and verification
steps are in [the deployment guide](../deployment.md).
