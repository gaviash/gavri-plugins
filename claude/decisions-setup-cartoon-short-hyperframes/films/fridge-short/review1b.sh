cd ~/claude-server/fridge-short
until grep -q CODEX_DONE codex_review_code1.log; do sleep 15; done
~/.npm-global/bin/codex exec resume 01a1c1a9-515e-7ba3-9b57-756f555a36b3 --skip-git-repo-check --dangerously-bypass-approvals-and-sandbox - < prompt_review_code1b.md > codex_review_code1b.log 2>&1
echo CODEX_DONE >> codex_review_code1b.log
