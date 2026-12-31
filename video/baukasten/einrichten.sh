#!/bin/bash
# Einmal je Sitzung: Python-Umgebung für den Baukasten. Aufruf: bash baukasten/einrichten.sh ZIELORDNER
apt-get install -y -q libegl1 libgl1 >/dev/null 2>&1
python3 -m venv "$1" && "$1/bin/pip" install -q numpy scipy opencv-python-headless==5.1.0.* skia-python==144.* uharfbuzz && "$1/bin/python" -c "import skia,cv2,uharfbuzz,scipy;print('bereit')"
