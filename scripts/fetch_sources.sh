#!/usr/bin/env bash
# Fetch all 9 CC-BY 3.0 / Public Domain source clips and extract identical 16 kHz mono WAV segments.
# Requirements: yt-dlp, ffmpeg, curl, jq
set -euo pipefail
OUT="${1:-work/sources}"
mkdir -p "$OUT/raw" "$OUT/clips"

fetch_yt() {
  local key="$1" url="$2" from="$3" dur="$4"
  echo "Fetching $key ($url)..."
  yt-dlp -f "bestaudio/best" --no-playlist -o "$OUT/raw/${key}.%(ext)s" "$url"
  local raw
  raw=$(ls "$OUT/raw/${key}".* | head -n 1)
  ffmpeg -v error -y -ss "$from" -t "$dur" -i "$raw" -vn -ac 1 -ar 16000 "$OUT/clips/${key}.wav"
}

fetch_yt "tech-en-ja"      "https://www.youtube.com/watch?v=9qen5CKjUe8" 60  240
fetch_yt "talk-ja-en"      "https://www.youtube.com/watch?v=0XuIyg2mi4E" 30  240
fetch_yt "podcast-ko-ja"   "https://www.youtube.com/watch?v=Ux-TMWnmntM" 60  240
fetch_yt "interview-es-en" "https://www.youtube.com/watch?v=iJ6oqlq95SU" 660 240
fetch_yt "podcast-zh-ja"   "https://www.youtube.com/watch?v=38vcP5f_Y00" 720 240
fetch_yt "interview-fr-en" "https://www.youtube.com/watch?v=Nt7jR4D1ZWc" 180 240
fetch_yt "interview-de-en" "https://www.youtube.com/watch?v=hGzPiwEikW4" 300 240
fetch_yt "podcast-en-es"   "https://www.youtube.com/watch?v=VGP27emzlyU" 540 240

# NASA Public Domain (Wikimedia Commons)
NASA_API="https://commons.wikimedia.org/w/api.php?action=query&titles=File:NASA_Interview_Opportunity-_Celebrate_our_Dynamic_Planet_with_a_NASA_Expert_this_Earth_Day_(SVS14327_-_Lesley_Ott_2023EarthDay_Interview).webm&prop=imageinfo&iiprop=url&format=json"
NASA_URL=$(curl -sS -A "LiveDubbingBenchmark/1.0" "$NASA_API" | jq -r '.query.pages | to_entries[0].value.imageinfo[0].url')
curl -sSL -A "LiveDubbingBenchmark/1.0" "$NASA_URL" -o "$OUT/raw/solo-en-ja.webm"
ffmpeg -v error -y -ss 24 -t 90 -i "$OUT/raw/solo-en-ja.webm" -vn -ac 1 -ar 16000 "$OUT/clips/solo-en-ja.wav"

echo "Done. Extracted 9 clips into $OUT/clips/"
