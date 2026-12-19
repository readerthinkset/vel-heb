"""Rotate the Grove Quest worlds (scene_grove/worlds.js holds how each one looks).

Every post gets the next world from a shuffled deck, so all 20 appear before any
repeats and two posts in a row never share a world. State lives in
output/history/grove_world_deck.json.
"""
from __future__ import annotations

import json
import random
from datetime import datetime

import config

WORLDS = (
    "meadow", "sakura", "autumn", "beach", "snow", "lavender", "sunflower", "bamboo", "nightglow", "desert",
    "mushroom", "jungle", "lake", "tulips", "savanna", "aurora", "rainbow", "islands", "sunset", "orchard",
)
# The hero also rotates, on its own deck (12 characters vs 20 worlds, so pairings keep changing).
# scene_grove/characters.js holds how each one looks.
HEROES = ("sprout", "fox", "bunny", "panda", "cat", "penguin", "frog", "bear", "chick", "koala", "owl", "dragon")
# Flag badge in the header (scene_grove/flags/<code>.png), by LANGUAGE["name"] when config has no "flag".
FLAGS = {
    "Spanish": "es", "Afrikaans": "za", "Albanian": "al", "Arabic": "sa", "Bosnian": "ba", "Catalan": "es-ct",
    "Czech": "cz", "Dutch": "nl", "Filipino": "ph", "German": "de", "Gujarati": "in", "Hebrew": "il",
    "Hungarian": "hu", "Icelandic": "is", "Indonesian": "id", "Japanese": "jp", "Odia": "in", "Punjabi": "in",
    "Romanian": "ro", "Serbian": "rs", "Slovenian": "si", "Slovak": "sk", "Swahili": "ke", "Vietnamese": "vn",
    "Welsh": "gb-wls", "Chinese": "cn", "Danish": "dk", "Finnish": "fi", "French": "fr", "Georgian": "ge",
    "Greek": "gr", "Hindi": "in", "Italian": "it", "Kannada": "in", "Korean": "kr", "Norwegian": "no",
    "Polish": "pl", "Portuguese": "br", "Russian": "ru", "Swedish": "se", "Tamil": "in", "Telugu": "in",
    "Thai": "th", "Ukrainian": "ua",
}


def grove_flag() -> str:
    return config.LANGUAGE.get("flag") or FLAGS.get(config.LANGUAGE.get("name", ""), "")


DECK_FILE = config.HISTORY_DIR / "grove_world_deck.json"
HERO_FILE = config.HISTORY_DIR / "grove_hero_deck.json"


def _deal(path, items, label) -> str:
    data = {"deck": [], "recent": [], "updated": None}
    if path.exists():
        try:
            data = json.loads(path.read_text(encoding="utf-8"))
        except (json.JSONDecodeError, OSError):
            pass
    recent = [w for w in data.get("recent", []) if w in items]
    deck = [w for w in data.get("deck", []) if w in items]
    if not deck:
        deck = list(items)
        random.shuffle(deck)
        if recent and deck[0] == recent[-1]:
            deck.append(deck.pop(0))
    pick = deck.pop(0)
    data.update({"deck": deck, "recent": (recent + [pick])[-10:], "updated": datetime.now().isoformat()})
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(json.dumps(data, indent=2), encoding="utf-8")
    print(f"[{label}] {pick} ({len(deck)} left before reshuffle)")
    return pick


def next_grove_world() -> str:
    return _deal(DECK_FILE, WORLDS, "world")


def next_grove_hero() -> str:
    return _deal(HERO_FILE, HEROES, "hero")
