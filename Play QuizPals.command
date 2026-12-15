#!/bin/zsh
cd -- "${0:A:h}" || exit 1
url='http://127.0.0.1:4321/'
quizpals_is_ready() {
  /usr/bin/curl -fs --noproxy '*' --max-time 1 "$url" | /usr/bin/grep -q 'QuizPals'
}
if quizpals_is_ready; then
  /usr/bin/open "$url"
  exit 0
fi

runtime='/Applications/Codex.app/Contents/Resources/node'
if [[ ! -x "$runtime" ]]; then
  runtime="$(command -v node)"
fi
if [[ ! -x "$runtime" ]]; then
  echo 'QuizPals needs Node.js 20 or newer.'
  exit 1
fi
echo 'Keep this window open while you play. Press Control-C to stop QuizPals.'
(
  for attempt in {1..40}; do
    if quizpals_is_ready; then
      /usr/bin/open "$url"
      exit 0
    fi
    sleep 0.2
  done
  echo "Could not open QuizPals. Check that port 4321 is free."
) &
exec "$runtime" server.mjs
