"""Every skill (both plugins) and the start-epic plan template open with the standing block."""
import re
import unittest
from pathlib import Path

REPO = Path(__file__).resolve().parents[2]
SKILLS = sorted(REPO.glob("plugins/peak-workflow/skills/*/SKILL.md")) + sorted(REPO.glob("plugins/peak-media/skills/*/SKILL.md"))
PLAN = REPO / "plugins/peak-workflow/skills/start-epic/PLAN_TEMPLATE.md"
LABEL = "**Standing rules (whole run).**"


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


if __name__ == "__main__":
    unittest.main()
