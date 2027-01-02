#!/bin/bash
# Uso: tools/testes/publicar.sh "0.103: o que mudou". Para se algum teste falhar. Leva até 2 minutos.
cd "$(dirname "$0")/../.." || exit 1
r=$(timeout 110 node --experimental-default-type=module --test tests/*.test.js 2>&1 | grep -E "^# (pass|fail)|^not ok"); echo "$r"
echo "$r" | grep -q "^# fail 0" || { echo "TESTE FALHOU, nada publicado"; exit 1; }
git add -A && git commit -qm "$1"
timeout 30 git pull -q --rebase origin main && timeout 60 git push -q origin HEAD:main
for i in $(seq 1 11); do o=$(timeout 20 gh api "repos/carlossantosrj1988-creator/MyArpg/actions/runs?head_sha=$(git rev-parse HEAD)" --jq '.workflow_runs[]|[.status,.conclusion,.name]|@tsv'); [ "$(echo "$o" | grep -c completed)" -ge 2 ] && break; sleep 6; done
echo "$o"; git status -sb | head -1
