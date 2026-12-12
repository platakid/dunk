#!/bin/bash
set -euo pipefail
plutil -lint Skyjam.xcodeproj/project.pbxproj
plutil -lint Skyjam/PrivacyInfo.xcprivacy
xcodebuild -list -project Skyjam.xcodeproj
for file in index.html game.js art.js ui.js style.css atlas.png night.png; do
  test -s "Skyjam/Game/$file"
done
node scripts/test.cjs
