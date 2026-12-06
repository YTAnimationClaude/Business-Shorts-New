#!/usr/bin/env bash
# Puts a finished video on its own branch media/<slug> (one file, video.mp4) for the publishing workflow.
#   publish/stage_media.sh <slug> <path/to/final.mp4>
# Run only after the owner's Approve & publish tap (or their "publish" in chat).
set -euo pipefail
slug="${1:?usage: stage_media.sh <slug> <video.mp4>}"; video="${2:?usage: stage_media.sh <slug> <video.mp4>}"
[ -f "$video" ] || { echo "no such file: $video" >&2; exit 1; }
case "$slug" in *[!a-z0-9-]*) echo "slug: lowercase letters, digits and dashes only" >&2; exit 1;; esac
size=$(stat -c %s "$video")
[ "$size" -lt 95000000 ] || { echo "over 95 MB: GitHub refuses files over 100 MB" >&2; exit 1; }
blob=$(git hash-object -w "$video")
tree=$(printf '100644 blob %s\tvideo.mp4\n' "$blob" | git mktree)
commit=$(git -c user.name=Claude -c user.email=noreply@anthropic.com commit-tree "$tree" -m "Media for $slug")
ref="refs/heads/media/$slug"
if git ls-remote --exit-code origin "$ref" >/dev/null 2>&1; then
  git push --force origin "$commit:$ref"     # replaces an earlier staged copy of the same video only
else
  git push origin "$commit:$ref"
fi
echo "media/$slug holds video.mp4 ($size bytes)"
