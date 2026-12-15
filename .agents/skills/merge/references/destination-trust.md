# Destination trust (Step 1)

**Destination trust**, before session's first push to this repo. Print no credentials:

- Push remote: `git remote get-url --push --all origin | node -e "process.stdout.write(require('fs').readFileSync(0,'utf8').replace(/:\/\/[^/@\r\n]*@/g,'://'))"`. The pipe strips an embedded token; never run it unpiped. More than 1 URL → stop, ask: `git push origin` sends to every URL, check covers only one.
- Active GitHub login only: `gh api user --jq .login`.
- Destination: `gh repo view --json nameWithOwner,visibility,viewerPermission,url`.
- Push remote must normalize to returned `nameWithOwner`; `viewerPermission` must be `WRITE`, `MAINTAIN`, or `ADMIN`.
- Every `git push` approval request includes verified login, repo, visibility, permission, and `gh repo view` URL.
- Every push: `git push origin HEAD:refs/heads/<branch>`, `-u` only on branch's first push (bare push or a refspec w/o destination can follow `remote.pushDefault`, `branch.<name>.pushRemote` or `remote.origin.push` to an unchecked target).
- Later pushes this session reuse the evidence only while push URL list unchanged.
- Remote not GitHub, queried repo does not match push remote, write permission absent, or check can't run → stop, ask user. Never weaken approvals or route around denial.
