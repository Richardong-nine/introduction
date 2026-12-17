#!/usr/bin/env python3
"""Static structure checks for the four-style portfolio."""

from __future__ import annotations

import sys
from html.parser import HTMLParser
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
INDEX = ROOT / "index.html"


class PortfolioParser(HTMLParser):
    def __init__(self) -> None:
        super().__init__()
        self.scenes: list[dict[str, str]] = []
        self.portrait_chapters: list[dict[str, str]] = []
        self.terrain_chapters: list[dict[str, str]] = []
        self.playground_chapters: list[dict[str, str]] = []
        self.stylesheets: list[str] = []
        self.scripts: list[str] = []
        self.chapter_targets: list[str] = []
        self.experience_roots: dict[str, dict[str, str]] = {}
        self.style_controls: list[dict[str, str]] = []
        self.portrait_images: list[dict[str, str]] = []
        self.text_parts: list[str] = []
        self.has_skip_link = False
        self.has_tree_link = False
        self.has_motion_control = False
        self.has_fullscreen_control = False
        self.has_main_content = False
        self.has_portrait_content = False
        self.has_terrain_content = False
        self.has_playground_content = False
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

        if tag == "section" and "portrait-chapter" in classes:
            self.portrait_chapters.append(
                {
                    "id": data.get("id", ""),
                    "chapter": data.get("data-portrait-chapter", ""),
                    "labelledby": data.get("aria-labelledby", ""),
                }
            )

        if tag == "section" and "terrain-chapter" in classes:
            self.terrain_chapters.append(
                {
                    "id": data.get("id", ""),
                    "chapter": data.get("data-terrain-chapter", ""),
                    "title": data.get("data-terrain-title", ""),
                    "labelledby": data.get("aria-labelledby", ""),
                }
            )

        if tag == "section" and "playground-panel" in classes:
            self.playground_chapters.append(
                {
                    "id": data.get("id", ""),
                    "chapter": data.get("data-playground-chapter", ""),
                    "title": data.get("data-playground-title", ""),
                    "labelledby": data.get("aria-labelledby", ""),
                }
            )

        if data.get("data-experience-root"):
            self.experience_roots[data["data-experience-root"]] = data

        if tag == "button" and data.get("data-style-choice"):
            self.style_controls.append(data)

        if tag == "img" and "portrait-photo" in classes:
            self.portrait_images.append(data)

        if tag == "link" and data.get("rel") == "stylesheet":
            self.stylesheets.append(data.get("href", ""))

        if tag == "script" and data.get("src"):
            self.scripts.append(data["src"])

        if tag == "a" and "skip-link" in classes:
            self.has_skip_link = bool(data.get("href"))

        if tag == "a" and data.get("href") == "/christmas-tree/":
            self.has_tree_link = True

        if data.get("id") == "main-content":
            self.has_main_content = True

        if data.get("id") == "portrait-content":
            self.has_portrait_content = True

        if data.get("id") == "terrain-content":
            self.has_terrain_content = True

        if data.get("id") == "playground-content":
            self.has_playground_content = True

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

    require(set(parser.experience_roots) == {"quantum", "portrait", "terrain", "playground"}, "all four experience roots are required")
    require(len(parser.style_controls) == 4, "exactly four style controls are required")
    require(
        {control["data-style-choice"] for control in parser.style_controls} == {"quantum", "portrait", "terrain", "playground"},
        "style controls must target quantum, portrait, terrain, and playground",
    )
    require(all(control.get("aria-pressed") for control in parser.style_controls), "style controls need aria-pressed")

    expected_portrait_ids = [f"portrait-{index:02d}" for index in range(7)]
    require(len(parser.portrait_chapters) == 7, f"expected 7 portrait chapters, found {len(parser.portrait_chapters)}")
    require(
        [chapter["id"] for chapter in parser.portrait_chapters] == expected_portrait_ids,
        "portrait chapter IDs are invalid",
    )
    require(
        all(chapter["labelledby"] == f"{chapter['id']}-title" for chapter in parser.portrait_chapters),
        "every portrait chapter must reference its title",
    )

    expected_terrain_ids = [f"terrain-{index:02d}" for index in range(7)]
    require(len(parser.terrain_chapters) == 7, f"expected 7 terrain chapters, found {len(parser.terrain_chapters)}")
    require(
        [chapter["id"] for chapter in parser.terrain_chapters] == expected_terrain_ids,
        "terrain chapter IDs are invalid",
    )
    require(all(chapter["title"] for chapter in parser.terrain_chapters), "every terrain chapter needs a title")
    require(
        all(chapter["labelledby"] == f"{chapter['id']}-title" for chapter in parser.terrain_chapters),
        "every terrain chapter must reference its title",
    )

    expected_playground_ids = [f"playground-{index:02d}" for index in range(7)]
    require(len(parser.playground_chapters) == 7, f"expected 7 playground chapters, found {len(parser.playground_chapters)}")
    require(
        [chapter["id"] for chapter in parser.playground_chapters] == expected_playground_ids,
        "playground chapter IDs are invalid",
    )
    require(all(chapter["title"] for chapter in parser.playground_chapters), "every playground chapter needs a title")
    require(
        all(chapter["labelledby"] == f"{chapter['id']}-title" for chapter in parser.playground_chapters),
        "every playground chapter must reference its title",
    )

    require(len(parser.portrait_images) >= 1, "portrait experience needs the supplied portrait")
    require(
        all(image.get("src") == "assets/images/dong-jianming-portrait.jpg" for image in parser.portrait_images),
        "portrait images must use the project-local asset",
    )
    require(all(image.get("alt") for image in parser.portrait_images), "portrait images need descriptive alt text")
    require((ROOT / "assets/images/dong-jianming-portrait.jpg").is_file(), "portrait asset is missing")

    stylesheet_paths = {href.split("?", 1)[0] for href in parser.stylesheets}
    for stylesheet in ("assets/quantum.css", "assets/portrait.css", "assets/terrain.css", "assets/playground.css"):
        require(stylesheet in stylesheet_paths, f"stylesheet is missing: {stylesheet}")
    script_paths = {src.split("?", 1)[0] for src in parser.scripts}
    for script in (
        "assets/quantum-runtime.js",
        "assets/quantum-canvas.js",
        "assets/portrait-runtime.js",
        "assets/terrain-runtime.js",
        "assets/playground-runtime.js",
        "assets/style-switcher.js",
    ):
        require(script in script_paths, f"runtime is missing: {script}")
    require("html-ppt/assets/runtime.js" not in script_paths, "legacy html-ppt runtime is still loaded")

    for required_text in (
        "8 年产品经验",
        "400%",
        "99%+",
        "OMS",
        "OMP",
        "WMS",
        "184 万",
        "ShipperGrid",
        "直行便",
        "CJdropshipping",
        "机蜜",
        "AI 产品实践",
    ):
        require(required_text in parser.text, f"required source fact is missing: {required_text}")

    require(parser.has_skip_link, "skip link is missing")
    require(parser.has_tree_link, "Christmas tree link is missing")
    tree = ROOT / "christmas-tree"
    tree_page = (tree / "index.html").read_text(encoding="utf-8")
    for asset in ("assets/tree.js", "assets/tree.css", "starlight.css"):
        require(asset in tree_page and (tree / asset).is_file(), f"missing tree asset: {asset}")
    require(parser.has_main_content, "quantum main content landmark is missing")
    require(parser.has_portrait_content, "portrait main content landmark is missing")
    require(parser.has_terrain_content, "terrain main content landmark is missing")
    require(parser.has_playground_content, "playground main content landmark is missing")
    require(parser.has_motion_control, "labelled motion control is missing")
    require(parser.has_fullscreen_control, "labelled fullscreen control is missing")
    require(parser.canvas_is_hidden_from_accessibility, "decorative canvas must be aria-hidden")
    require(parser.chapter_targets == expected_ids, f"chapter navigation targets are invalid: {parser.chapter_targets}")

    print(
        "Portfolio verification passed: "
        f"{len(parser.scenes)} quantum scenes, {len(parser.portrait_chapters)} portrait chapters, "
        f"{len(parser.terrain_chapters)} terrain chapters, {len(parser.playground_chapters)} playground chapters, "
        f"{len(parser.stylesheets)} stylesheets, {len(parser.scripts)} scripts."
    )
    return 0


if __name__ == "__main__":
    try:
        raise SystemExit(main())
    except AssertionError as error:
        print(f"Portfolio verification failed: {error}", file=sys.stderr)
        raise SystemExit(1)
