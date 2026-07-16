#!/usr/bin/env python3
"""Dependency-free structural checks for the static portfolio site."""
from __future__ import annotations

from html.parser import HTMLParser
from pathlib import Path
import sys

ROOT = Path(__file__).resolve().parents[1]
INDEX = ROOT / "index.html"


class PortfolioParser(HTMLParser):
    def __init__(self) -> None:
        super().__init__(convert_charrefs=True)
        self.scenes: list[dict[str, str]] = []
        self.stylesheets: list[str] = []
        self.scripts: list[str] = []
        self.chapter_targets: list[str] = []
        self.text_parts: list[str] = []
        self.has_skip_link = False
        self.has_motion_control = False
        self.has_fullscreen_control = False
        self.has_main_content = False
        self.canvas_is_hidden_from_accessibility = False
        self._ignored_depth = 0

    @staticmethod
    def attrs_dict(attrs: list[tuple[str, str | None]]) -> dict[str, str]:
        return {key: value or "" for key, value in attrs}

    def handle_starttag(self, tag: str, attrs: list[tuple[str, str | None]]) -> None:
        data = self.attrs_dict(attrs)
        classes = set(data.get("class", "").split())

        if tag in {"script", "style"}:
            self._ignored_depth += 1

        if tag == "section" and "scene" in classes:
            self.scenes.append(
                {
                    "id": data.get("id", ""),
                    "title": data.get("data-title", ""),
                    "labelledby": data.get("aria-labelledby", ""),
                }
            )

        if tag == "link" and data.get("rel") == "stylesheet":
            self.stylesheets.append(data.get("href", ""))

        if tag == "script" and data.get("src"):
            self.scripts.append(data["src"])

        if tag == "a" and "skip-link" in classes and data.get("href") == "#scene-01":
            self.has_skip_link = True

        if data.get("id") == "main-content":
            self.has_main_content = True

        if data.get("data-action") == "toggle-motion":
            self.has_motion_control = bool(data.get("aria-label") or data.get("title"))

        if data.get("data-action") == "toggle-fullscreen":
            self.has_fullscreen_control = bool(data.get("aria-label") or data.get("title"))

        if tag in {"a", "button"} and "chapter-link" in classes and data.get("data-target"):
            self.chapter_targets.append(data["data-target"])

        if tag == "canvas" and data.get("id") == "quantum-canvas":
            self.canvas_is_hidden_from_accessibility = data.get("aria-hidden") == "true"

    def handle_endtag(self, tag: str) -> None:
        if tag in {"script", "style"} and self._ignored_depth:
            self._ignored_depth -= 1

    def handle_data(self, data: str) -> None:
        if not self._ignored_depth:
            normalized = " ".join(data.split())
            if normalized:
                self.text_parts.append(normalized)

    @property
    def scene_ids(self) -> list[str]:
        return [scene["id"] for scene in self.scenes]

    @property
    def scene_titles(self) -> list[str]:
        return [scene["title"] for scene in self.scenes]

    @property
    def text(self) -> str:
        return " ".join(self.text_parts)


def require(condition: bool, message: str) -> None:
    if not condition:
        raise AssertionError(message)


def main() -> int:
    parser = PortfolioParser()
    parser.feed(INDEX.read_text(encoding="utf-8"))

    expected_ids = [f"scene-{index:02d}" for index in range(1, 12)]
    require(len(parser.scenes) == 11, f"expected 11 scenes, found {len(parser.scenes)}")
    require(parser.scene_ids == expected_ids, f"unexpected scene IDs: {parser.scene_ids}")
    require(all(parser.scene_titles), "every scene needs a data-title")
    require(len(set(parser.scene_titles)) == 11, "scene titles must be unique")
    require(
        all(scene["labelledby"] == f"{scene['id']}-title" for scene in parser.scenes),
        "every scene must reference its title with aria-labelledby",
    )

    require("assets/quantum.css" in parser.stylesheets, "quantum stylesheet is missing")
    require("assets/quantum-runtime.js" in parser.scripts, "quantum runtime is missing")
    require("assets/quantum-canvas.js" in parser.scripts, "quantum canvas runtime is missing")
    require("html-ppt/assets/runtime.js" not in parser.scripts, "legacy html-ppt runtime is still loaded")

    for required_text in ("8 年产品经验", "400%", "99%+", "OMS", "OMP", "WMS", "184 万"):
        require(required_text in parser.text, f"required source fact is missing: {required_text}")

    require(parser.has_skip_link, "skip link to the first scene is missing")
    require(parser.has_main_content, "main content landmark is missing")
    require(parser.has_motion_control, "labelled motion control is missing")
    require(parser.has_fullscreen_control, "labelled fullscreen control is missing")
    require(parser.canvas_is_hidden_from_accessibility, "decorative canvas must be aria-hidden")
    require(parser.chapter_targets == expected_ids, f"chapter navigation targets are invalid: {parser.chapter_targets}")

    print(
        "Portfolio verification passed: "
        f"{len(parser.scenes)} scenes, {len(parser.chapter_targets)} chapter controls, "
        f"{len(parser.stylesheets)} stylesheets, {len(parser.scripts)} scripts."
    )
    return 0


if __name__ == "__main__":
    try:
        raise SystemExit(main())
    except AssertionError as error:
        print(f"Portfolio verification failed: {error}", file=sys.stderr)
        raise SystemExit(1)
