"""Task epics and platform checks: `kind:`, `platform:`, `checks:` and `checked-TOR-…:` sidecar lines,
`tor-lifecycle checks`, and `mark --checked-pass/--checked-fail`."""
import unittest

from fixtures import FixtureRepo, parse_tsv, scenario, tor_lifecycle as tl

A1, A2, A3, B1 = "TOR-01-Alpha01", "TOR-01-Bravo01", "TOR-01-Charl01", "TOR-02-Delta01"
S1, S2, S3 = (scenario(A1, "The tool shall run"), scenario(A2, "The tool shall print help"),
              scenario(A3, "The tool shall exit 0"))
SB = scenario(B1, "The tool shall export a report")
CHECK = "docs/implementation-plan/status/epic-wIn0001.md"


class SidecarLineTests(unittest.TestCase):
    def parse(self, text):
        return tl.parse_sidecar("wIn0001", "status: Not Started\nrequirements: —\n" + text)

    def test_platform_check_lines_parse(self):
        sc = self.parse("kind: task\nplatform: Windows 11\nchecks: cMpl001, TOR-01-Alpha01\n"
                        "checked-TOR-01-Alpha01: 2026-10-26 0123456789ab\n"
                        "checked-TOR-01-Bravo01: 2026-10-26 FAIL — path uses '/' (#12)\n")
        self.assertEqual((sc.kind, sc.platform, sc.checks), ("task", "Windows 11", ["cMpl001", A1]))
        self.assertEqual(sc.checked, {A1: "2026-10-26 0123456789ab", A2: "2026-10-26 FAIL — path uses '/' (#12)"})
        self.assertEqual(sc.requirements, [])
        self.assertEqual(sc.extra, {})

    def test_task_epic_without_platform_parses(self):
        sc = self.parse("kind: task\n")
        self.assertEqual((sc.kind, sc.platform, sc.checks), ("task", "", []))

    def test_bad_lines_are_data_errors(self):
        for text, words in [("kind: chore\n", "not an epic kind"),
                            ("kind: task\nplatform: Windows 11\n", "both `platform:` and `checks:`"),
                            ("kind: task\nchecks: cMpl001\n", "both `platform:` and `checks:`"),
                            ("platform: Windows 11\nchecks: cMpl001\n", "add `kind: task`"),
                            ("kind: task\nchecked-TOR-01-Alpha01: 2026-10-26 0123456789ab\n", "belong to a platform check"),
                            ("kind: task\nplatform: Linux\nchecks: cMpl001\nchecked-TOR-01-Alpha01: yes\n",
                             "YYYY-MM-DD <fingerprint>")]:
            with self.subTest(text=text), self.assertRaises(tl.DataError) as cm:
                self.parse(text)
            self.assertIn(words, " ".join(cm.exception.problems))


class PlatformCheckTests(unittest.TestCase):
    def setUp(self):
        self.repo = repo = FixtureRepo()
        self.addCleanup(repo.cleanup)
        repo.feature("01", "core", [S1, S2, S3])
        repo.feature("02", "report", [SB])
        repo.sidecar("cMpl001", status="Complete", requirements=[A1, A2, A3], waived=f"{A3} → bLd0002",
                     verified={A1: S1.fp(), A2: S2.fp()})
        repo.sidecar("bLd0002", status="In Progress", requirements=[A3, B1])
        self.check_epic(f"cMpl001")
        repo.commit("fixture")

    def check_epic(self, checks, **lines):
        self.repo.sidecar("wIn0001", kind="task", platform="Windows 11", checks=checks, **lines)

    def read(self):
        return (self.repo.root / CHECK).read_text(encoding="utf-8")

    def mark(self, *args):
        return self.repo.cli("mark", "wIn0001", "--today", "2026-10-26", *args)

    def test_checks_expands_an_epic_to_its_unwaived_requirements(self):
        code, out = self.repo.json_cli("checks", "wIn0001")
        self.assertEqual(code, 0)
        self.assertEqual([r["tor"] for r in out["requirements"]], [A1, A2])  # A3 is waived to bLd0002
        self.assertEqual({r["owner"] for r in out["requirements"]}, {"cMpl001"})
        self.assertEqual(out["summary"]["not checked"], 2)
        self.assertEqual((out["platform"], out["problems"]), ("Windows 11", []))

    def test_unknown_target_and_open_owner_are_problems(self):
        self.check_epic(f"cMpl001, {B1}, bLd0002, nOpe999, TOR-01-Gone001")
        code, out = self.repo.json_cli("checks", "wIn0001")
        self.assertEqual(code, 1)
        self.assertEqual([r["tor"] for r in out["requirements"]], [A1, A2])
        problems = " | ".join(out["problems"])
        self.assertIn(f"{B1}: owned by epic bLd0002, which is In Progress, not Complete", problems)
        self.assertIn("bLd0002: epic bLd0002 is In Progress, not Complete", problems)
        self.assertIn("nOpe999: neither a TOR ID nor an epic", problems)
        self.assertIn("TOR-01-Gone001: not a live requirement", problems)

    def test_checks_refuses_an_epic_that_is_not_a_platform_check(self):
        result = self.repo.cli("checks", "cMpl001")
        self.assertEqual(result.returncode, 2)
        self.assertIn("not a platform check", result.stderr)

    def test_mark_checked_writes_its_own_block_and_nothing_else(self):
        result = self.mark("--checked-pass", A1, "--checked-fail", A2, " path uses '/' (#12) ")
        self.assertEqual(result.returncode, 0, result.stderr)
        sc = tl.parse_sidecar("wIn0001", self.read())
        self.assertEqual(sc.checked, {A1: f"2026-10-26 {S1.fp()}", A2: "2026-10-26 FAIL — path uses '/' (#12)"})
        self.assertEqual((sc.verified, sc.unverified, sc.requirements), ({}, {}, []))
        self.assertEqual((sc.kind, sc.platform, sc.checks), ("task", "Windows 11", ["cMpl001"]))
        self.assertEqual(parse_tsv(result.stdout)[0], ("wIn0001", "checked", f"{A1}: 2026-10-26 {S1.fp()}"))
        self.assertIn(f"checked-{A1}: 2026-10-26 {S1.fp()}\n", self.read())  # one plain `key: value` line each
        self.assertNotIn("\n  ", self.read())  # no indented block: a 3.4 reader keeps unknown keys, not blocks
        rows = {r["tor"]: r for r in self.repo.json_cli("checks", "wIn0001")[1]["requirements"]}
        self.assertEqual((rows[A1]["state"], rows[A2]["state"], rows[A2]["reason"]),
                         ("passed", "failed", "path uses '/' (#12)"))
        # A later pass replaces the failure.
        self.assertEqual(self.mark("--checked-pass", A2).returncode, 0)
        self.assertEqual(tl.parse_sidecar("wIn0001", self.read()).checked[A2], f"2026-10-26 {S2.fp()}")

    def test_a_changed_requirement_makes_its_check_stale(self):
        self.assertEqual(self.mark("--checked-pass", A1).returncode, 0)
        self.repo.feature("01", "core", [scenario(A1, "The tool shall run quietly"), S2, S3])
        rows = {r["tor"]: r for r in self.repo.json_cli("checks", "wIn0001")[1]["requirements"]}
        self.assertEqual(rows[A1]["state"], "passed (stale)")

    def test_mark_checked_refusals(self):
        for args, words in [(["--checked-pass", A3], "not among the requirements epic wIn0001 checks"),
                            (["--checked-pass", A1, "--checked-fail", A1, "no"], "both --checked-pass and --checked-fail"),
                            (["--checked-fail", A1, " "], "--checked-fail needs a reason"),
                            (["--checked-pass", A1, "--pass", A1], "give them on their own")]:
            with self.subTest(args=args):
                result = self.mark(*args)
                self.assertEqual(result.returncode, 2)
                self.assertIn(words, result.stderr)
        result = self.repo.cli("mark", "cMpl001", "--checked-pass", A1)
        self.assertEqual(result.returncode, 2)
        self.assertIn("not a platform check", result.stderr)

    def test_checked_lines_never_reach_states_findings_or_ownership(self):
        before_states, before_check = self.repo.states(), self.repo.check()
        self.assertEqual(self.mark("--checked-fail", A1, "crashes on start", "--checked-pass", A2).returncode, 0)
        self.repo.git("add", "-A")
        self.assertEqual(self.repo.states(), before_states)
        self.assertEqual(self.repo.check(), before_check)
        self.assertEqual(self.repo.states()[A1]["state"], "Verified")
        self.assertFalse([f for f in self.repo.check() if f.get("kind") == "multi-owner"])


if __name__ == "__main__":
    unittest.main()
