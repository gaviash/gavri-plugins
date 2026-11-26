# ping Codex every 15 min (max 8 h); when it answers, run the round-5 review
cd ~/claude-server/fridge-short
for i in $(seq 1 32); do
  if timeout 240 ~/.npm-global/bin/codex exec --skip-git-repo-check "Réponds seulement: OK" < /dev/null 2>&1 | grep -q "^OK"; then
    echo "codex up at $(date)" > codex_retry.log
    timeout 3600 ~/.npm-global/bin/codex exec --skip-git-repo-check --dangerously-bypass-approvals-and-sandbox -C ~/claude-server/fridge-short - < prompt_review_video6.md > codex_review_video6.log 2>&1
    echo CODEX_DONE >> codex_review_video6.log; exit 0
  fi
  echo "try $i failed at $(date)" >> codex_retry.log; sleep 900
done
echo "GAVE_UP" >> codex_retry.log
