#!/bin/bash
cd "$(dirname "$0")/poc" || exit 1
source venv/bin/activate
python cli.py
