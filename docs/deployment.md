# Stage deployment

Forgejo Actions deploys the public `choihunchul/conweb` repository to the stage
environment. Pushes to `main`, version tags matching `v*`, stage tags matching
`stage-*`, and manual workflow runs for those trusted refs deploy the event commit. Use a release tag
such as `v0.1.0` (or later) after the commit is verified. Pull requests and
fork-originated events do not run this workflow.

## Build and runtime

The stage deploy script builds an immutable `conweb` image from the checked-out
commit and updates only the `conweb` Git stack through Portainer. The image
serves the Vite/React single-page app with unprivileged Nginx on port `8080`;
client routes fall back to `index.html`. The runtime health check is `/healthz`,
and `/version.json` reports the deployed version and revision. Compose uses the
prebuilt local image selected by `CONWEB_IMAGE_TAG` and never pulls or builds it.
The deployment verifies the running image ID, image tag, version, and revision.
For a manual local build from the intended checkout, use:

```sh
docker build --pull --build-arg APP_VERSION=stage --build-arg GIT_SHA="$(git rev-parse HEAD)" --tag conweb:stage .
```

The stack and containers
use the `app=conweb` and `environment=stage` labels. Forgejo repository topics
describe the app and environment; Portainer CE supports tags on environments,
not stacks, so the stage environment carries the Portainer tag.

The in-memory inquiry form is a front-end demo. It does not call an API or
persist submissions.

## Stage prerequisites and access

- Forgejo Actions must be enabled for the public repository, with a dedicated
  repository-scoped host runner available under the `conweb-stage-host` label.
  Deployment workflows run only for trusted `main` and release tag changes.
- The host deployment script must have its local Portainer CLI configured and
  the stage Portainer environment tagged. The script uses that local
  configuration; no workflow secret is required.
- Portainer must be reachable from the host, and the stage stack must use the
  existing `traefik_default` external network. Verify the Cloudflare Tunnel
  route and container health after initial setup.
- The stage hostname is `conweb.devfor.link`; access authentication belongs
  only on stage.
- Stage stack ID: **pending root verification and stack creation**.

Keep Portainer credentials on the deployment host. Do not put keys in this
repository, workflow variables, command output, or logs. Any stage authentication
is stage-only; never paste credentials into a deployment run.

## Deploy and rollback

1. Merge or push the verified change to `main`, or push a version tag such as
   `v0.1.0` pointing to the verified commit.
2. Follow the Forgejo Actions run and verify `/healthz` and `/version.json` on
   stage.
3. To roll back, push a new version tag pointing to a previously verified
   commit, or create a new tag for that commit. Do not force-push or move an
   existing tag; the deploy script serializes runs and skips stale `main`
   jobs.

Portainer fetches the Compose file from the `main` ref, which can advance after
the script checks it and before Portainer fetches it. A serialized newer job
corrects that race when it runs. Release tags pin the Compose ref to the tagged
commit and avoid this moving-branch race.

Initial live stack ID, host script readiness, and successful end-to-end stage
health verification remain for root to confirm after infrastructure setup.
