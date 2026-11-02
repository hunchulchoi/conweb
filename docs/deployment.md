# Stage deployment

The public site is [https://conweb.devfor.link](https://conweb.devfor.link), served
from the public Forgejo repository
[choihunchul/conweb](https://forgejo.dgst.me/choihunchul/conweb). Forgejo Actions
deploys trusted `main`, `v*` and `stage-*` refs, plus manual runs for trusted
refs; pull requests and fork-originated events do not run this deployment
workflow. The first actual push to `main` completed successfully in
[Actions run 1](https://forgejo.dgst.me/choihunchul/conweb/actions/runs/1).

## Initial verification snapshot (2026-11-02)

- Initial `main` deployment commit: `15e733bc56209811287823ddbc69a96c6bf212d5`.
- Portainer Git stack: `conweb`, stack ID `60`, endpoint `3` on the host's
  local Docker socket.
- Initial image and healthy container: `conweb:sha-15e733bc5620-stage` in
  `conweb-web-1`.
- At this snapshot, public `/version.json` reported version `stage` and the
  initial deployment's full SHA above.
- The repository-scoped Forgejo runner is active with the dedicated
  `conweb-stage-host` label. The Forgejo repository topics are `conweb`,
  `stage`, `frontend`, `react`, and `medical-consulting`.
- Portainer environment tag `1` identifies stage. Stack and container labels include `app=conweb` and `environment=stage`.
- Cloudflare ingress retained its existing 41 rules and appended the `conweb` route. DNS uses the existing tunnel.

The first-stage preflight passed: 42/42 tests in the Docker Node 22 build;
non-root, read-only runtime; health and version endpoints; SPA route fallback;
and hashed-asset caching. The deploy verifies the running image ID, image tag,
version, and revision. Nginx serves the React single-page app without elevated
privileges on port `8080`; `/healthz` is the health endpoint and `/version.json`
identifies the deployment.

The inquiry form is an in-memory front-end demo. It does not call an API or persist submissions.

## Build and deploy behavior

The stage image is built from the checked-out commit and tagged by commit SHA.
The Portainer Git stack uses the prebuilt local image selected by
`CONWEB_IMAGE_TAG`; runtime Compose does not build or pull images. A manual
local build from the intended checkout is:

```sh
docker build --pull --build-arg APP_VERSION=stage --build-arg GIT_SHA="$(git rev-parse HEAD)" --tag conweb:stage .
```

Portainer fetches the Compose file from the selected Git ref. For `main`, that
ref can advance after the deploy script's stale-commit check and before Portainer
fetches it; the serialized newer run corrects this moving-ref race. A release
tag pins the Compose ref to its tagged commit.

To deploy the current feature branch to `main` and create an annotated release
tag for that commit:

```sh
git push origin HEAD:main
git tag -a v0.1.0 -m "Release v0.1.0" HEAD
git push origin v0.1.0
```

Follow the Actions run, then verify `/healthz` and `/version.json` on the public
site. Confirm the version and full revision match the intended tag and commit.

## Access and rollback

Keep Portainer credentials on the deployment host. They do not belong in this
repository, workflow variables, command output, or logs. Stage authentication,
if enabled, belongs only on stage.

For rollback, deploy a new version tag pointing to a previously verified
commit, or create a new tag for that commit. Do not force-push or move an
existing tag. The deploy script serializes runs and skips stale `main` jobs.
