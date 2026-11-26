cd ~/claude-server/fridge-short
timeout 3600 ~/.npm-global/bin/codex exec --skip-git-repo-check --ignore-user-config -c model="gpt-6.1-sol" -c model_reasoning_effort="high" --dangerously-bypass-approvals-and-sandbox -C ~/claude-server/fridge-short - < prompt_review_video6.md > codex_review_video6.log 2>&1
echo CODEX_DONE >> codex_review_video6.log
