"""Word-level captions with whisper.cpp (local, free). Replaces captions.sh so it also runs on Windows.

Usage:
  python tools/captions.py voice.wav out/captions [--lang hi]   -> writes out/captions.json
  python tools/captions.py voice.wav out/captions --stt sarvam  -> also out/captions.sarvam.txt (Sarvam's
      transcript, opt-in; Sarvam has no word timestamps, so the word timings in the .json stay whisper's.
      tools/prepare.py --stt sarvam puts Sarvam's words on whisper's timings.)

Needs `whisper-cli` (whisper.cpp) on PATH or in tools/bin/, and the model tools/models/ggml-base.en.bin
(English) or tools/models/ggml-small.bin (multilingual, used for every other language, e.g. Hindi).
"""
import shutil
import subprocess
import sys
import tempfile
from pathlib import Path

TOOLS = Path(__file__).resolve().parent
MODEL = TOOLS / "models" / "ggml-base.en.bin"
MULTILINGUAL_MODEL = TOOLS / "models" / "ggml-small.bin"


def whisper_cli() -> str:
    exe = "whisper-cli.exe" if sys.platform == "win32" else "whisper-cli"
    local = TOOLS / "bin" / exe
    found = str(local) if local.is_file() else shutil.which("whisper-cli")
    if not found:
        raise SystemExit("whisper-cli not found: install whisper.cpp or put it in tools/bin/")
    return found


def transcribe(audio: Path, out_base: Path, lang: str = "en") -> Path:
    model = MODEL if lang == "en" else MULTILINGUAL_MODEL
    if not model.is_file():
        raise SystemExit(f"captions model missing: {model} (run setup-own.sh)")
    with tempfile.TemporaryDirectory() as tmp:
        wav16 = Path(tmp) / "whisper.wav"
        # whisper.cpp expects 16 kHz mono PCM
        subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-i", str(audio),
                        "-ar", "16000", "-ac", "1", "-c:a", "pcm_s16le", str(wav16)], check=True)
        # -ml 1 -sow: one word per segment, split on word boundaries
        cmd = [whisper_cli(), "-m", str(model), "-l", lang, "-f", str(wav16), "-ml", "1", "-sow", "-oj", "-of", str(out_base), "-np"]
        if subprocess.run(cmd, capture_output=True).returncode != 0:
            subprocess.run([cmd[0], "-ng", *cmd[1:]], check=True, capture_output=True)  # no GPU (Metal) available
    return out_base.with_suffix(".json")


if __name__ == "__main__":
    args = sys.argv[1:]
    lang = "en"
    if "--lang" in args:
        i = args.index("--lang")
        lang = args[i + 1]
        del args[i:i + 2]
    stt = "whisper"
    if "--stt" in args:
        i = args.index("--stt")
        stt = args[i + 1]
        del args[i:i + 2]
    print(f"wrote {transcribe(Path(args[0]), Path(args[1]), lang)}")
    if stt == "sarvam":
        from sarvam import transcribe_text  # tools/sarvam.py

        txt = Path(args[1]).with_suffix(".sarvam.txt")
        txt.write_text(transcribe_text(Path(args[0]), lang) + "\n")
        print(f"wrote {txt}")
