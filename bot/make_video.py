#!/usr/bin/env python3
"""Make one new AI video and add it to the shop.

This runs inside GitHub Actions (see .github/workflows/make-video.yml).
It needs the WAVESPEED_API_KEY secret in the repository.

What one run does:
1. Takes the first prompt from bot/video_prompts.json and moves it to the end.
2. Asks WaveSpeedAI to make a 5 second video.
3. Saves the video in videos/.
4. Makes a poster picture from the video in images/ (when ffmpeg is there).
5. Adds a new video product at the top of products.json.

The website reads products.json, so the new video shows up by itself.
"""

import json
import os
import re
import shutil
import subprocess
import sys
import time
import urllib.error
import urllib.parse
import urllib.request
from datetime import datetime, timezone
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
PROMPTS_FILE = ROOT / "bot" / "video_prompts.json"
PRODUCTS_FILE = ROOT / "products.json"
IMAGES_DIR = ROOT / "images"
VIDEOS_DIR = ROOT / "videos"

API_BASE = "https://api.wavespeed.ai/api/v3"
MODEL = "alibaba/happywan/text-to-video"
RESOLUTION = "720p"
ASPECT = "16:9"
DURATION = 5
DEFAULT_PRICE = "$1.99"
DEFAULT_BUY = "https://cash.app/$amenjohnson13"
DEFAULT_DESCRIPTION = "AI-made video. Full video file sent by email."
DEFAULT_POSTER = "images/video-placeholder.svg"
MAX_DOWNLOAD_BYTES = 120 * 1024 * 1024


def is_https_url(url):
    try:
        parsed = urllib.parse.urlparse(url)
    except ValueError:
        return False
    return parsed.scheme == "https" and bool(parsed.netloc)


def check_inside(path, folder):
    """Refuse to write a file outside the folder it belongs to."""
    path = Path(path).resolve()
    folder = Path(folder).resolve()
    if folder not in path.parents:
        raise RuntimeError("Refusing to write a file outside %s" % folder.name)
    return path


def request_json(url, api_key, payload=None, timeout=60):
    if not is_https_url(url):
        raise RuntimeError("Refused an API URL that is not HTTPS")
    headers = {"Authorization": "Bearer " + api_key}
    data = None
    if payload is not None:
        headers["Content-Type"] = "application/json"
        data = json.dumps(payload).encode("utf-8")
    method = "POST" if payload is not None else "GET"
    req = urllib.request.Request(url, data=data, headers=headers, method=method)
    try:
        with urllib.request.urlopen(req, timeout=timeout) as resp:
            return json.loads(resp.read().decode("utf-8"))
    except urllib.error.HTTPError as err:
        body = err.read().decode("utf-8", "replace")
        raise RuntimeError("API error %s: %s" % (err.code, body[:500])) from err


def generate_video_url(prompt, api_key):
    submit = request_json(
        API_BASE + "/" + MODEL,
        api_key,
        {
            "prompt": prompt,
            "resolution": RESOLUTION,
            "aspect_ratio": ASPECT,
            "duration": DURATION,
            "generate_audio": True,
        },
    )
    task = submit.get("data", submit)
    task_id = task.get("id")
    if not task_id:
        raise RuntimeError("No task id in reply: " + json.dumps(submit)[:500])

    # Only follow a result URL from the API host. This keeps the key from
    # being sent to any other host.
    result_url = task.get("urls", {}).get("get")
    if not isinstance(result_url, str) or not result_url.startswith(API_BASE + "/"):
        result_url = API_BASE + "/predictions/" + str(task_id) + "/result"

    delay = 3
    for _ in range(90):
        time.sleep(delay)
        result = request_json(result_url, api_key)
        data = result.get("data", result)
        status = data.get("status")
        if status == "completed":
            outputs = data.get("outputs") or []
            if not outputs:
                raise RuntimeError("Task completed but has no output URL")
            output = outputs[0]
            if not isinstance(output, str) or not is_https_url(output):
                raise RuntimeError("Task returned an output URL that is not HTTPS")
            return output
        if status in ("failed", "cancelled", "timeout", "deleted"):
            raise RuntimeError(
                "Task %s ended with status %s: %s"
                % (task_id, status, json.dumps(data)[:500])
            )
        delay = min(delay + 1, 10)
    raise RuntimeError("Gave up waiting for the video to be ready")


def download(url, dest, timeout=180):
    if not is_https_url(url):
        raise RuntimeError("Refused to download from a URL that is not HTTPS")
    req = urllib.request.Request(url, headers={"User-Agent": "ai-art-shop-bot"})
    with urllib.request.urlopen(req, timeout=timeout) as resp:
        data = resp.read(MAX_DOWNLOAD_BYTES + 1)
    if len(data) > MAX_DOWNLOAD_BYTES:
        raise RuntimeError("Downloaded video is too big")
    if not data:
        raise RuntimeError("Downloaded video is empty")
    dest.write_bytes(data)
    return len(data)


def slugify(text):
    slug = re.sub(r"[^a-z0-9]+", "-", text.lower()).strip("-")
    return slug or "video"


def make_poster(video_path, poster_path):
    ffmpeg = shutil.which("ffmpeg")
    if not ffmpeg:
        return False
    try:
        subprocess.run(
            [
                ffmpeg, "-y", "-loglevel", "error",
                "-ss", "1", "-i", str(video_path),
                "-frames:v", "1", "-q:v", "3", str(poster_path),
            ],
            check=True,
            timeout=120,
        )
    except Exception as err:  # noqa: BLE001 - poster is optional
        print("Could not make a poster: %s" % err)
        return False
    return poster_path.exists() and poster_path.stat().st_size > 0


def main():
    api_key = os.environ.get("WAVESPEED_API_KEY", "").strip()
    if not api_key:
        print(
            "WAVESPEED_API_KEY is missing. Add it as a repository secret named "
            "waveaiapi (Settings > Secrets and variables > Actions).",
            file=sys.stderr,
        )
        return 1

    prompts = json.loads(PROMPTS_FILE.read_text(encoding="utf-8"))
    products = json.loads(PRODUCTS_FILE.read_text(encoding="utf-8"))
    if not prompts:
        print("bot/video_prompts.json is empty. Add at least one prompt.", file=sys.stderr)
        return 1

    # Take the first prompt and send it to the back of the line for next time.
    item = prompts.pop(0)
    prompts.append(item)

    print("Making video: %s" % item["title"])
    video_url = generate_video_url(item["prompt"], api_key)

    stamp = datetime.now(timezone.utc).strftime("%Y%m%d-%H%M%S")
    slug = slugify(item["title"])
    filename = "%s-%s.mp4" % (slug, stamp)
    VIDEOS_DIR.mkdir(exist_ok=True)
    IMAGES_DIR.mkdir(exist_ok=True)
    dest = check_inside(VIDEOS_DIR / filename, VIDEOS_DIR)
    size = download(video_url, dest)
    print("Saved %s (%d bytes)" % (dest.relative_to(ROOT), size))

    poster_path = check_inside(IMAGES_DIR / ("%s-%s.jpg" % (slug, stamp)), IMAGES_DIR)
    if make_poster(dest, poster_path):
        poster = "images/" + poster_path.name
    else:
        poster = DEFAULT_POSTER

    product = {
        "id": "%s-%s" % (slug, stamp),
        "type": "video",
        "title": item["title"],
        "description": item.get("description", DEFAULT_DESCRIPTION),
        "price": item.get("price", DEFAULT_PRICE),
        "image": poster,
        "video": "videos/" + filename,
        "buy": item.get("buy", os.environ.get("BUY_URL", DEFAULT_BUY)),
    }
    products.insert(0, product)

    PROMPTS_FILE.write_text(
        json.dumps(prompts, indent=2, ensure_ascii=False) + "\n", encoding="utf-8"
    )
    PRODUCTS_FILE.write_text(
        json.dumps(products, indent=2, ensure_ascii=False) + "\n", encoding="utf-8"
    )
    print("Added video product: %s" % product["title"])
    return 0


if __name__ == "__main__":
    sys.exit(main())
