#!/usr/bin/env bash
# Setup for running this studio for YOUR OWN channel (no Polyjuice content repo, no team sync).
#   ./setup-own.sh        Safe to run again: finished steps are skipped.
set -euo pipefail
cd "$(dirname "$0")"
step() { printf '\n== %s\n' "$1"; }
retry() { local n; for n in 1 2 3 4 5; do "$@" && return 0; [ $n -lt 5 ] && { echo "  attempt $n failed; retrying in $((n * 10)) s"; sleep $((n * 10)); }; done; return 1; }

step "Homebrew"
if ! command -v brew >/dev/null; then
  /bin/bash -c "$(curl -fsSL https://raw.githubusercontent.com/Homebrew/install/HEAD/install.sh)"
  [ -x /opt/homebrew/bin/brew ] && eval "$(/opt/homebrew/bin/brew shellenv)"
fi

step "Tools: Git, Node.js, Python 3.12, FFmpeg, whisper.cpp, espeak-ng"
# Prebuilt Node / Python 3.12 / ffmpeg in ~/.local and whisper-cli in tools/bin count too (on old
# macOS Homebrew compiles everything from source, which takes hours). Kokoro's espeak-ng comes
# bundled with the espeakng-loader Python package, so no system espeak-ng is needed.
export PATH="$HOME/.local/node/bin:$HOME/.local/bin:$PATH"
need() { command -v "$1" >/dev/null 2>&1 || brew install "$2"; }
need git git
need node node
need ffmpeg ffmpeg
[ -x tools/bin/whisper-cli ] || need whisper-cli whisper-cpp
need python3.12 python@3.12
PY="$(command -v python3.12)"

step "Studio packages (npm)"
npm ci

step "Python packages (tools/.venv)"
[ -x tools/.venv/bin/python ] || "$PY" -m venv tools/.venv
retry tools/.venv/bin/python -m pip install --upgrade pip
retry tools/.venv/bin/python -m pip install -r tools/requirements.txt
SPACY_GH="https://github.com/explosion/spacy-models/releases/download/en_core_web_sm-3.8.0/en_core_web_sm-3.8.0-py3-none-any.whl"
SPACY_HF="https://huggingface.co/spacy/en_core_web_sm/resolve/main/en_core_web_sm-any-py3-none-any.whl"
tools/.venv/bin/python -c "import en_core_web_sm" 2>/dev/null \
  || retry tools/.venv/bin/python -m pip install "$SPACY_GH" \
  || retry tools/.venv/bin/python -m pip install "$SPACY_HF"

step "Captions model"
mkdir -p tools/models
[ -f tools/models/ggml-base.en.bin ] || retry curl -L --fail -o tools/models/ggml-base.en.bin \
  https://huggingface.co/ggerganov/whisper.cpp/resolve/main/ggml-base.en.bin
# multilingual model for Hindi captions (~470 MB)
[ -f tools/models/ggml-small.bin ] || retry curl -L --fail -o tools/models/ggml-small.bin \
  https://huggingface.co/ggerganov/whisper.cpp/resolve/main/ggml-small.bin

step "Your channel's workspace"
mkdir -p workspace/projects workspace/library/music workspace/library/assets workspace/library/characters workspace/brand/logo secrets .studio
chmod 700 secrets

step "Quick check: voice"
mkdir -p out
tools/.venv/bin/python tools/tts.py "Setup complete. Your studio is ready." out/setup-test.wav --voice am_michael \
  && echo "  voice OK: out/setup-test.wav" || echo "  voice test failed (see the error above)"

printf '\nDone. Start the studio with:  npm run dashboard   → http://localhost:3200\n'
