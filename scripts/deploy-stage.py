#!/usr/bin/env python3
"""Build the event commit and deploy only the conweb Portainer Git stack."""
from __future__ import annotations

import argparse
import fcntl
import json
import os
from pathlib import Path
import re
import ssl
import subprocess
import sys
import time
import urllib.error
import urllib.parse
import urllib.request

REPOSITORY = "https://forgejo.dgst.me/choihunchul/conweb"
STACK_NAME = "conweb"
ENDPOINT_ID = 3
ROOT = Path(__file__).resolve().parents[1]


def command(*args: str, capture: bool = False) -> str:
    result = subprocess.run(args, cwd=ROOT, check=True, text=True,
                            stdout=subprocess.PIPE if capture else None)
    return result.stdout.strip() if capture else ""


def portainer_auth() -> tuple[str, str]:
    """Reuse host credentials; never pass them as argv or print their values."""
    token = os.environ.get("PORTAINERCTL_TOKEN")
    url = os.environ.get("PORTAINERCTL_URL", "https://localhost:9443")
    if not token:
        import yaml  # Installed on the stage host; not an app dependency.
        config_path = Path(os.environ.get("PORTAINER_CONFIG", "~/.portainerctl/config.yaml")).expanduser()
        config = yaml.safe_load(config_path.read_text())

        def find(value):
            if isinstance(value, dict):
                if "token" in value and "url" in value:
                    return value
                for child in value.values():
                    found = find(child)
                    if found:
                        return found
            elif isinstance(value, list):
                for child in value:
                    found = find(child)
                    if found:
                        return found
            return None

        auth = find(config)
        if not auth:
            raise RuntimeError("No configured Portainer context with url/token")
        token, url = auth["token"], auth["url"]
    parsed = urllib.parse.urlsplit(url)
    if parsed.scheme != "https" or parsed.hostname not in {"localhost", "127.0.0.1", "::1"}:
        raise RuntimeError("Stage deployment expects the configured local HTTPS Portainer endpoint")
    return url.rstrip("/"), token


class Portainer:
    def __init__(self):
        self.url, self.token = portainer_auth()
        # The existing Portainer uses a self-signed certificate on loopback only.
        self.context = ssl._create_unverified_context()

    def request(self, method: str, path: str, data=None):
        body = json.dumps(data).encode() if data is not None else None
        request = urllib.request.Request(self.url + "/api" + path, data=body, method=method,
                                         headers={"X-API-Key": self.token, "Content-Type": "application/json"})
        try:
            with urllib.request.urlopen(request, context=self.context, timeout=600) as response:
                raw = response.read()
                return json.loads(raw) if raw else None
        except urllib.error.HTTPError as error:
            detail = error.read(2000).decode(errors="replace").replace(self.token, "[REDACTED]")
            raise RuntimeError(f"Portainer {method} {path}: HTTP {error.code}: {detail}") from None

    def stack(self):
        matches = [stack for stack in self.request("GET", "/stacks")
                   if stack["Name"] == STACK_NAME and stack["EndpointId"] == ENDPOINT_ID]
        if len(matches) > 1:
            raise RuntimeError("Ambiguous conweb stack")
        if matches:
            git = matches[0].get("GitConfig") or {}
            if str(git.get("URL", "")).removesuffix(".git").rstrip("/") != REPOSITORY:
                raise RuntimeError("Existing conweb stack is not linked to the expected repository")
            return matches[0]
        return None


def remote_commit(ref: str) -> str:
    output = command("git", "ls-remote", "origin", ref, capture=True)
    if not output:
        raise RuntimeError(f"Remote ref is missing: {ref}")
    return output.split()[0]


def health_and_version(expected: str, version: str, image: str, image_id: str) -> dict:
    deadline = time.monotonic() + 180
    while time.monotonic() < deadline:
        ids = command("docker", "ps", "--filter", "label=com.docker.compose.project=conweb",
                      "--filter", "label=com.docker.compose.service=web", "--format", "{{.ID}}", capture=True).splitlines()
        if len(ids) == 1:
            item = json.loads(command("docker", "inspect", ids[0], capture=True))[0]
            health = item.get("State", {}).get("Health", {}).get("Status")
            if health == "healthy" and item["Config"]["Image"] == image and item["Image"] == image_id:
                result = json.loads(command("docker", "exec", ids[0], "wget", "-q", "-O", "-",
                                            "http://127.0.0.1:8080/version.json", capture=True))
                if result == {"version": version, "revision": expected}:
                    return {"container": item["Name"].lstrip("/"), "health": health, **result}
        time.sleep(2)
    raise RuntimeError("conweb did not become healthy with the expected image/version within 180s")


def deploy(sha_argument: str, ref: str, dry_run: bool) -> None:
    if ref != "refs/heads/main" and not re.fullmatch(r"refs/tags/(?:v|stage-)[A-Za-z0-9._/-]+", ref):
        raise RuntimeError("Only main, v* tags and stage-* tags may deploy")
    if not re.fullmatch(r"[0-9a-fA-F]{40}", sha_argument):
        raise RuntimeError("Expected a full event SHA")
    expected = command("git", "rev-parse", f"{sha_argument}^{{commit}}", capture=True)
    if command("git", "rev-parse", "HEAD", capture=True) != expected:
        raise RuntimeError("Checkout does not match the event commit")
    if command("git", "status", "--porcelain", "--untracked-files=all", capture=True):
        raise RuntimeError("Deployment requires a clean checkout")
    version = ref.removeprefix("refs/tags/") if ref.startswith("refs/tags/") else "stage"
    suffix = re.sub(r"[^A-Za-z0-9_.-]", "-", version)[:64]
    image_tag = f"sha-{expected[:12]}-{suffix}"
    image = f"conweb:{image_tag}"
    api = Portainer()
    stack = api.stack()
    if not any(endpoint["Id"] == ENDPOINT_ID for endpoint in api.request("GET", "/endpoints")):
        raise RuntimeError("Configured stage environment 3 is missing")
    if ref == "refs/heads/main" and remote_commit(ref) != expected:
        print(json.dumps({"status": "skipped-stale-main", "revision": expected}), flush=True)
        return
    if dry_run:
        print(json.dumps({"status": "ready", "stack_id": stack["Id"] if stack else None,
                          "revision": expected, "version": version, "image": image}), flush=True)
        return

    print(json.dumps({"status": "building", "revision": expected, "version": version, "image": image}), flush=True)
    command("docker", "build", "--pull", "--build-arg", f"APP_VERSION={version}",
            "--build-arg", f"GIT_SHA={expected}", "--tag", image, ".")
    image_id = command("docker", "image", "inspect", "--format", "{{.Id}}", image, capture=True)
    if not image_id:
        raise RuntimeError("Built image has no image ID")
    # A newer main push may have arrived while tests and the image were built.
    if ref == "refs/heads/main" and remote_commit(ref) != expected:
        print(json.dumps({"status": "skipped-stale-main-after-build", "revision": expected}), flush=True)
        return
    values = {"CONWEB_IMAGE_TAG": image_tag, "APP_VERSION": version, "GIT_SHA": expected}
    env = {entry["name"]: entry["value"] for entry in (stack or {}).get("Env", [])}
    env.update(values)
    environment = [{"name": name, "value": value} for name, value in env.items()]
    if stack:
        api.request("PUT", f"/stacks/{stack['Id']}/git/redeploy?endpointId={ENDPOINT_ID}", {
            "RepositoryReferenceName": ref, "RepositoryAuthentication": False,
            "Env": environment, "Prune": False, "PullImage": False, "ForceRecreate": True,
        })
    else:
        api.request("POST", f"/stacks/create/standalone/repository?endpointId={ENDPOINT_ID}", {
            "Name": STACK_NAME, "RepositoryURL": REPOSITORY,
            "RepositoryReferenceName": ref, "RepositoryAuthentication": False,
            "ComposeFile": "compose.yaml", "Env": environment,
        })
    checked = health_and_version(expected, version, image, image_id)
    stack = api.stack()
    if not stack:
        raise RuntimeError("Healthy container has no matching Portainer Git stack")
    print(json.dumps({"status": "deployed", "stack_id": stack["Id"], "image": image, **checked}), flush=True)


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--sha", required=True)
    parser.add_argument("--ref", required=True)
    parser.add_argument("--dry-run", action="store_true")
    args = parser.parse_args()
    lock_path = Path.home() / ".cache" / "conweb-deploy.lock"
    lock_path.parent.mkdir(parents=True, exist_ok=True)
    with lock_path.open("a") as lock:
        fcntl.flock(lock, fcntl.LOCK_EX)
        deploy(args.sha, args.ref, args.dry_run)


if __name__ == "__main__":
    try:
        main()
    except (RuntimeError, subprocess.CalledProcessError, OSError) as error:
        print(f"conweb deployment failed: {error}", file=sys.stderr)
        raise SystemExit(1)
