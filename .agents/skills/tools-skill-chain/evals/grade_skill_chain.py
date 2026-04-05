"""
Grader script for tools-skill-chain eval assertions.

Usage:
    python grade_skill_chain.py <workspace_dir> <skill_chain_path> <skills_dir>

Example:
    python grade_skill_chain.py ./iteration-1/eval-1/with_skill e:/tmp/antigravity/.agents/skills/skill-chain.md e:/tmp/antigravity/.agents/skills
"""

import json
import os
import re
import sys
from pathlib import Path


def count_actual_skills(skills_dir: str) -> list[str]:
    """Count actual skill directories that contain SKILL.md."""
    skills = []
    for d in Path(skills_dir).iterdir():
        if d.is_dir() and (d / "SKILL.md").exists():
            skills.append(d.name)
    return sorted(skills)


def read_file(path: str) -> str | None:
    """Read file contents, return None if not exists."""
    try:
        with open(path, "r", encoding="utf-8") as f:
            return f.read()
    except FileNotFoundError:
        return None


def check_file_exists(skill_chain_path: str) -> tuple[bool, str]:
    """Assert: skill-chain.md exists."""
    exists = os.path.exists(skill_chain_path)
    return exists, f"File {'exists' if exists else 'NOT FOUND'} at {skill_chain_path}"


def check_inventory_table(content: str, actual_skills: list[str]) -> tuple[bool, str]:
    """Assert: Skill Inventory table lists all skills."""
    if "## Skill Inventory" not in content:
        return False, "Missing '## Skill Inventory' section"

    missing = []
    for skill in actual_skills:
        # skill-chain itself doesn't need to be in inventory as a "skill"
        if f"`{skill}`" not in content and skill != "tools-skill-chain":
            # Check without backticks too
            if skill not in content:
                missing.append(skill)

    if missing:
        return False, f"Missing {len(missing)} skills from inventory: {', '.join(missing[:5])}..."
    return True, f"All {len(actual_skills)} skills found in inventory"


def check_total_count(content: str, actual_count: int) -> tuple[bool, str]:
    """Assert: Total count matches actual skill count."""
    match = re.search(r"\*\*Total:\s*(\d+)\s*skills?\s*across\s*(\d+)\s*categor", content)
    if not match:
        return False, "Missing 'Total: N skills across M categories' line"

    stated_count = int(match.group(1))
    if stated_count != actual_count:
        return False, f"Stated {stated_count} skills but found {actual_count} actual skill directories"
    return True, f"Total count accurate: {stated_count} skills"


def check_mermaid_graph(content: str) -> tuple[bool, str]:
    """Assert: Mermaid dependency graph present with subgraphs."""
    if "```mermaid" not in content:
        return False, "No ```mermaid code block found"

    mermaid_match = re.search(r"```mermaid\n(.+?)```", content, re.DOTALL)
    if not mermaid_match:
        return False, "Mermaid block is empty or malformed"

    mermaid_content = mermaid_match.group(1)

    has_graph = "graph" in mermaid_content
    has_subgraph = "subgraph" in mermaid_content
    has_arrows = "-->" in mermaid_content or "-.->|" in mermaid_content

    issues = []
    if not has_graph:
        issues.append("missing 'graph' directive")
    if not has_subgraph:
        issues.append("missing 'subgraph' groupings")
    if not has_arrows:
        issues.append("missing arrow connections")

    if issues:
        return False, f"Mermaid graph incomplete: {', '.join(issues)}"
    return True, "Mermaid graph present with subgraphs and connections"


def check_chain_details(content: str) -> tuple[bool, str]:
    """Assert: Chain Details section with per-skill tables."""
    if "## Chain Details" not in content:
        return False, "Missing '## Chain Details' section"

    # Check for direction indicators
    has_upstream = "⬆️ Upstream" in content or "Upstream" in content
    has_downstream = "⬇️ Downstream" in content or "Downstream" in content
    has_assistant = "🔧 Assistant" in content or "Assistant" in content

    directions_found = sum([has_upstream, has_downstream, has_assistant])
    if directions_found < 2:
        return False, f"Only {directions_found}/3 relationship types found in Chain Details"

    # Count subsections (### headers under Chain Details)
    chain_section = content.split("## Chain Details")[1].split("\n## ")[0]
    subsections = re.findall(r"### \S+", chain_section)

    if len(subsections) < 5:
        return False, f"Only {len(subsections)} skills detailed, expected at least 5"

    return True, f"Chain Details present with {len(subsections)} skill breakdowns and {directions_found}/3 relationship types"


def check_category_groups(content: str) -> tuple[bool, str]:
    """Assert: Category Groups section organizing skills by prefix."""
    if "## Category Groups" not in content:
        return False, "Missing '## Category Groups' section"

    expected_categories = ["workflow-", "design-", "backend-", "frontend-", "tools-"]
    found = [cat for cat in expected_categories if cat in content.split("## Category Groups")[1].split("\n## ")[0]]

    if len(found) < 4:
        return False, f"Only {len(found)}/5 expected category groups found: {found}"
    return True, f"Category Groups present with {len(found)} expected categories"


def check_orphan_skills(content: str) -> tuple[bool, str]:
    """Assert: Orphan Skills section exists."""
    if "## Orphan Skills" not in content and "## Orphan" not in content:
        return False, "Missing '## Orphan Skills' section"
    return True, "Orphan Skills section present"


def check_memory_evolving_upstream(content: str) -> tuple[bool, str]:
    """Assert: memory-evolving is upstream for all workflow-* skills."""
    workflow_skills = [
        "workflow-brainstorming", "workflow-aidlc", "workflow-bugfix",
        "workflow-tdd", "workflow-ralph-loop", "workflow-springboot-tdd"
    ]

    # Check if memory-evolving appears as upstream for workflow skills
    # This can be in Chain Details or in the Mermaid graph
    chain_section = content.split("## Chain Details")[1] if "## Chain Details" in content else content

    missing_upstream = []
    for wf in workflow_skills:
        # Check Mermaid graph for memory -> workflow connections
        wf_short = wf.replace("workflow-", "")
        has_mermaid_link = (
            f"memory" in content and wf_short in content and
            ("memory" in content)
        )
        # Check chain details for the workflow
        if f"### {wf}" in chain_section:
            wf_section = chain_section.split(f"### {wf}")[1].split("\n### ")[0]
            if "memory-evolving" not in wf_section:
                # Could also be in memory-evolving's section as downstream
                if f"### memory-evolving" in chain_section:
                    mem_section = chain_section.split("### memory-evolving")[1].split("\n### ")[0]
                    if wf not in mem_section and wf.replace("workflow-", "") not in mem_section:
                        missing_upstream.append(wf)

    if missing_upstream:
        return False, f"memory-evolving not shown as upstream for: {', '.join(missing_upstream)}"
    return True, "memory-evolving correctly marked as upstream for all workflow skills"


def check_verification_gate_downstream(content: str) -> tuple[bool, str]:
    """Assert: verification-gate is downstream for code-producing workflows."""
    code_workflows = [
        "workflow-aidlc", "workflow-tdd", "workflow-bugfix",
        "workflow-ralph-loop", "workflow-springboot-tdd"
    ]

    chain_section = content.split("## Chain Details")[1] if "## Chain Details" in content else ""
    missing = []

    for wf in code_workflows:
        if f"### {wf}" in chain_section:
            wf_section = chain_section.split(f"### {wf}")[1].split("\n### ")[0]
            if "verification-gate" not in wf_section and "verification" not in wf_section.lower():
                missing.append(wf)

    if missing:
        return False, f"verification-gate not downstream for: {', '.join(missing)}"
    return True, "verification-gate correctly marked as downstream for all code-producing workflows"


def check_design_pipeline(content: str) -> tuple[bool, str]:
    """Assert: Design pipeline taste → stitch → frontend → shadcn-ui."""
    chain_patterns = content.split("## Chain Patterns")[1] if "## Chain Patterns" in content else content

    pipeline_keywords = ["design-taste", "design-stitch", "design-frontend", "frontend-shadcn"]
    found = [kw for kw in pipeline_keywords if kw in chain_patterns or kw in content]

    if len(found) < 3:
        return False, f"Design pipeline incomplete: only found {found}"

    # Check for the flow pattern
    has_flow = (
        ("taste" in content and "stitch" in content) and
        ("stitch" in content and "frontend" in content)
    )

    if not has_flow:
        return False, "Design pipeline flow not clearly documented"
    return True, "Design pipeline (taste → stitch → frontend → shadcn) present"


def check_auto_generated_header(content: str) -> tuple[bool, str]:
    """Assert: Auto-generated header with timestamp."""
    if "Auto-generated by" not in content and "auto-generated" not in content.lower():
        return False, "Missing auto-generated header"

    has_date = bool(re.search(r"\d{4}-\d{2}-\d{2}", content[:500]))
    if not has_date:
        return False, "Auto-generated header missing date/timestamp"
    return True, "Auto-generated header with timestamp present"


def check_delta_detection(content: str, new_skill_name: str = "test-fake-skill") -> tuple[bool, str]:
    """Assert: Newly added skill is detected and listed in inventory."""
    if new_skill_name not in content:
        return False, f"New skill '{new_skill_name}' not found anywhere in skill-chain.md"

    # Check it's in the inventory table
    inventory_section = content.split("## Skill Inventory")[1].split("\n## ")[0] if "## Skill Inventory" in content else ""
    if new_skill_name not in inventory_section:
        return False, f"New skill '{new_skill_name}' not in Skill Inventory table"

    # Check it's in orphan section or has relationships
    chain_section = content.split("## Chain Details")[1] if "## Chain Details" in content else ""
    orphan_section = content.split("## Orphan")[1].split("\n## ")[0] if "## Orphan" in content else ""

    in_chain = f"### {new_skill_name}" in chain_section
    in_orphan = new_skill_name in orphan_section

    if not in_chain and not in_orphan:
        return False, f"New skill '{new_skill_name}' found in inventory but not in Chain Details or Orphan Skills"

    location = "Chain Details" if in_chain else "Orphan Skills"
    return True, f"New skill '{new_skill_name}' detected in inventory and listed in {location}"


def check_broken_skill_handling(content: str, broken_skill_name: str = "test-broken-skill") -> tuple[bool, str]:
    """Assert: Skills with malformed SKILL.md are handled gracefully (listed but flagged)."""
    if broken_skill_name not in content:
        return False, f"Broken skill '{broken_skill_name}' not found — should still be listed even without valid frontmatter"

    # Check if it's flagged as broken/malformed
    has_warning = any(indicator in content for indicator in [
        "⚠️", "malformed", "no frontmatter", "no valid frontmatter",
        "broken", "invalid", "warning", "raw text", "No valid"
    ])

    if not has_warning:
        return False, f"Broken skill '{broken_skill_name}' listed but not flagged with any warning indicator"

    return True, f"Broken skill '{broken_skill_name}' handled gracefully — listed and flagged with warning"


def check_category_count_accuracy(content: str, actual_skills: list[str]) -> tuple[bool, str]:
    """Assert: Category count in total line matches actual unique prefixes."""
    match = re.search(r"\*\*Total:\s*\d+\s*skills?\s*across\s*(\d+)\s*categor", content)
    if not match:
        return False, "Cannot find category count in Total line"

    stated_categories = int(match.group(1))

    # Count actual unique prefixes
    prefixes = set()
    for skill in actual_skills:
        parts = skill.split("-", 1)
        if len(parts) > 1:
            prefixes.add(parts[0])
        else:
            prefixes.add("other")

    actual_categories = len(prefixes)

    # Allow ±2 tolerance (some categories might be merged/split)
    if abs(stated_categories - actual_categories) > 2:
        return False, f"Stated {stated_categories} categories but found {actual_categories} unique prefixes: {sorted(prefixes)}"

    return True, f"Category count reasonable: stated {stated_categories}, found {actual_categories} unique prefixes"


def grade(skill_chain_path: str, skills_dir: str) -> dict:
    """Run all assertions and return grading results."""
    actual_skills = count_actual_skills(skills_dir)
    content = read_file(skill_chain_path)

    results = {"expectations": []}

    # 1. File exists
    passed, evidence = check_file_exists(skill_chain_path)
    results["expectations"].append({
        "text": "skill-chain.md file exists",
        "passed": passed,
        "evidence": evidence
    })

    if content is None:
        # If file doesn't exist, all other checks fail
        for name in [
            "Inventory table complete", "Total count accurate",
            "Mermaid graph present", "Chain details section",
            "Category groups section", "Orphan skills section",
            "memory-evolving universal upstream", "verification-gate downstream",
            "Design pipeline chain", "Auto-generated header", "No skill missed",
            "Delta detection", "Broken skill handling", "Category count accuracy"
        ]:
            results["expectations"].append({
                "text": name,
                "passed": False,
                "evidence": "Cannot check - skill-chain.md does not exist"
            })
        return results

    # 2. Inventory table
    passed, evidence = check_inventory_table(content, actual_skills)
    results["expectations"].append({
        "text": "Inventory table lists all skills",
        "passed": passed,
        "evidence": evidence
    })

    # 3. Total count
    passed, evidence = check_total_count(content, len(actual_skills))
    results["expectations"].append({
        "text": "Total skill count matches actual",
        "passed": passed,
        "evidence": evidence
    })

    # 4. Mermaid graph
    passed, evidence = check_mermaid_graph(content)
    results["expectations"].append({
        "text": "Mermaid dependency graph present and valid",
        "passed": passed,
        "evidence": evidence
    })

    # 5. Chain details
    passed, evidence = check_chain_details(content)
    results["expectations"].append({
        "text": "Chain Details with per-skill relationship tables",
        "passed": passed,
        "evidence": evidence
    })

    # 6. Category groups
    passed, evidence = check_category_groups(content)
    results["expectations"].append({
        "text": "Category Groups organized by prefix",
        "passed": passed,
        "evidence": evidence
    })

    # 7. Orphan skills
    passed, evidence = check_orphan_skills(content)
    results["expectations"].append({
        "text": "Orphan Skills section present",
        "passed": passed,
        "evidence": evidence
    })

    # 8. memory-evolving upstream
    passed, evidence = check_memory_evolving_upstream(content)
    results["expectations"].append({
        "text": "memory-evolving is upstream for all workflow skills",
        "passed": passed,
        "evidence": evidence
    })

    # 9. verification-gate downstream
    passed, evidence = check_verification_gate_downstream(content)
    results["expectations"].append({
        "text": "verification-gate downstream for code-producing workflows",
        "passed": passed,
        "evidence": evidence
    })

    # 10. Design pipeline
    passed, evidence = check_design_pipeline(content)
    results["expectations"].append({
        "text": "Design pipeline (taste → stitch → frontend → shadcn) documented",
        "passed": passed,
        "evidence": evidence
    })

    # 11. Auto-generated header
    passed, evidence = check_auto_generated_header(content)
    results["expectations"].append({
        "text": "Auto-generated header with timestamp",
        "passed": passed,
        "evidence": evidence
    })

    # 12. No skill missed (completeness)
    missed = [s for s in actual_skills if s not in content]
    if missed:
        results["expectations"].append({
            "text": "No skill directory missed from output",
            "passed": False,
            "evidence": f"Missing {len(missed)} skills: {', '.join(missed[:5])}"
        })
    else:
        results["expectations"].append({
            "text": "No skill directory missed from output",
            "passed": True,
            "evidence": f"All {len(actual_skills)} skills accounted for"
        })

    # 13. Delta detection (new skill picked up)
    passed, evidence = check_delta_detection(content)
    results["expectations"].append({
        "text": "Delta detection: new skill detected in inventory",
        "passed": passed,
        "evidence": evidence
    })

    # 14. Broken skill handling (graceful degradation)
    passed, evidence = check_broken_skill_handling(content)
    results["expectations"].append({
        "text": "Broken skill handling: malformed SKILL.md handled gracefully",
        "passed": passed,
        "evidence": evidence
    })

    # 15. Category count accuracy
    passed, evidence = check_category_count_accuracy(content, actual_skills)
    results["expectations"].append({
        "text": "Category count accuracy in summary",
        "passed": passed,
        "evidence": evidence
    })

    return results


def main():
    if len(sys.argv) < 3:
        print("Usage: python grade_skill_chain.py <skill_chain_path> <skills_dir> [output_path]")
        print("Example: python grade_skill_chain.py .agents/skills/skill-chain.md .agents/skills")
        sys.exit(1)

    skill_chain_path = sys.argv[1]
    skills_dir = sys.argv[2]
    output_path = sys.argv[3] if len(sys.argv) > 3 else "grading.json"

    results = grade(skill_chain_path, skills_dir)

    # Save results FIRST (before any console output that might fail)
    os.makedirs(os.path.dirname(output_path) if os.path.dirname(output_path) else ".", exist_ok=True)
    with open(output_path, "w", encoding="utf-8") as f:
        json.dump(results, f, indent=2, ensure_ascii=False)

    # Summary
    total = len(results["expectations"])
    passed = sum(1 for e in results["expectations"] if e["passed"])

    try:
        print(f"\n{'='*60}")
        print(f"  SKILL-CHAIN GRADING RESULTS")
        print(f"{'='*60}")
        print(f"  Pass rate: {passed}/{total} ({passed/total*100:.0f}%)")
        print(f"{'='*60}\n")

        for exp in results["expectations"]:
            icon = "[PASS]" if exp["passed"] else "[FAIL]"
            print(f"  {icon} {exp['text']}")
            print(f"     {exp['evidence']}\n")

        print(f"Results saved to {output_path}")
    except UnicodeEncodeError:
        # Fallback for Windows consoles that can't handle Unicode
        print(f"Pass rate: {passed}/{total} ({passed/total*100:.0f}%)")
        print(f"Results saved to {output_path}")

    # Exit with non-zero if any failed
    sys.exit(0 if passed == total else 1)


if __name__ == "__main__":
    main()
