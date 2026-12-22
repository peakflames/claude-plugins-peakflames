"""Skill files (peak-workflow and peak-media; epic-workflow is out of scope): every skill and the
start-epic plan template open with the standing block, every Markdown file in a skill's folder is named in
its SKILL.md, and each SKILL.md is within the size target (plugins/peak-workflow/CLAUDE.md, Skill File
Rules) or on the allowlist below, which may only shrink."""
import re
import unittest
from pathlib import Path

REPO = Path(__file__).resolve().parents[2]
SKILLS = sorted(REPO.glob("plugins/peak-workflow/skills/*/SKILL.md")) + sorted(REPO.glob("plugins/peak-media/skills/*/SKILL.md"))
PLAN = REPO / "plugins/peak-workflow/skills/start-epic/PLAN_TEMPLATE.md"
LABEL = "**Standing rules (whole run).**"

MAX_LINES, MAX_CHARS = 500, 40_000
# Skills over target that wait for their split (tmp/guidance-alignment-plan.md, steps 5-12b), each
# with the (lines, characters) it may not grow past. Take a skill off when its split lands. To let
# one grow before then, raise its numbers here, on purpose, in the same commit.
ALLOWLIST = {
    "peak-workflow/add": (733, 49305),
    "peak-workflow/autopilot": (1397, 106603),
    "peak-workflow/capture-requirements": (1845, 137359),
    "peak-workflow/discover": (600, 39112),
    "peak-workflow/doctor": (865, 63766),
    "peak-workflow/mockup": (719, 41386),
    "peak-workflow/plan-project": (1013, 66723),
    "peak-workflow/quick-fix": (606, 64613),
    "peak-workflow/setup": (1881, 122914),
    "peak-workflow/status": (567, 37953),
    "peak-workflow/wrapup-epic": (1388, 106915),
}


def body(path: Path) -> str:
    text = path.read_text()
    m = re.match(r"---\n.*?\n---\n", text, re.S)
    return text[m.end():] if m else text


def first_paragraph(text: str) -> str:
    text = re.sub(r"^\s*# [^\n]*\n", "", text)  # an H1 title may come first
    return text.strip().split("\n\n", 1)[0]


class StandingBlockTests(unittest.TestCase):
    def test_every_skill_opens_with_the_block_naming_its_own_file(self):
        self.assertGreaterEqual(len(SKILLS), 23)
        for f in SKILLS:
            with self.subTest(skill=f.parent.name):
                para = first_paragraph(body(f))
                self.assertTrue(para.startswith(LABEL), f"{f.relative_to(REPO)} does not open with the block")
                self.assertIn(f"${{CLAUDE_PLUGIN_ROOT}}/skills/{f.parent.name}/SKILL.md", para)
                self.assertEqual(body(f).count(LABEL), 1)

    def test_autopilot_block_lets_the_announcer_rule_win(self):
        text = body(REPO / "plugins/peak-workflow/skills/autopilot/SKILL.md")
        self.assertIn("announcer, not the", first_paragraph(text))

    def test_plan_template_carries_the_block_above_the_opening_steps(self):
        text = PLAN.read_text()
        self.assertLess(text.index(LABEL), text.index("## Opening steps"))
        self.assertIn("**Standing rules**", (REPO / "plugins/peak-workflow/skills/start-epic/SKILL.md").read_text())


def size(path: Path) -> tuple[int, int]:
    text = path.read_text()
    return text.count("\n"), len(text)


def key(path: Path) -> str:
    return f"{path.parents[2].name}/{path.parent.name}"


class SkillSizeTests(unittest.TestCase):
    def test_size_report(self):
        report, failures = [], []
        for f in SKILLS:
            lines, chars = size(f)
            over = lines > MAX_LINES or chars > MAX_CHARS
            k = key(f)
            if over:
                report.append(f"{k}: {lines} lines, {chars} characters")
            if k in ALLOWLIST:
                max_l, max_c = ALLOWLIST[k]
                if not over:
                    failures.append(f"{k} is within target now: take it off ALLOWLIST")
                elif lines > max_l or chars > max_c:
                    failures.append(f"{k} grew past its allowlisted size ({lines}/{max_l} lines, {chars}/{max_c} characters): split it, or raise its numbers on purpose")
            elif over:
                failures.append(f"{k} is over {MAX_LINES} lines or {MAX_CHARS} characters ({lines}, {chars}): split it (Splitting a Skill, plugins/peak-workflow/CLAUDE.md)")
        stale = sorted(set(ALLOWLIST) - {key(f) for f in SKILLS})
        failures += [f"{k} is on ALLOWLIST but has no SKILL.md" for k in stale]
        if report:
            print("\nSKILL.md over target (" + str(MAX_LINES) + " lines / " + str(MAX_CHARS) + " characters):\n  " + "\n  ".join(report))
        self.assertEqual(failures, [])


class SkillFolderTests(unittest.TestCase):
    def test_every_markdown_file_in_a_skill_folder_is_named_in_its_skill(self):
        # Markdown files are what Claude reads; scripts and the assets they copy are not.
        for f in SKILLS:
            text = f.read_text()
            for x in sorted(f.parent.rglob("*.md")):
                if x == f or {"__pycache__", "node_modules"} & set(x.parts):
                    continue
                rel = x.relative_to(f.parent)
                with self.subTest(file=f"{key(f)}/{rel.as_posix()}"):
                    if len(rel.parts) == 1:
                        self.assertIn(x.name, text, "name it in SKILL.md at the step that reads it")
                    else:
                        self.assertTrue(rel.as_posix() in text or f"{rel.parts[0]}/" in text,
                                        "name the file or its folder in SKILL.md")


if __name__ == "__main__":
    unittest.main()
