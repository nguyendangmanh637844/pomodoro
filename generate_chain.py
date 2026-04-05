import os
import glob
import re
from datetime import datetime

skills_dir = r"e:\tmp\antigravity\.agents\skills"
skill_files = glob.glob(os.path.join(skills_dir, "*", "SKILL.md"))

skills = {}


def parse_yaml_field(fm_text, field_name):
    """Parse a YAML field that may be single-line or multiline (> or >-)."""
    # Try single-line first: field: "value" or field: 'value' or field: value
    single_match = re.search(
        rf'^{field_name}:\s*["\'](.+?)["\']' + r'\s*$',
        fm_text, re.MULTILINE
    )
    if single_match:
        return single_match.group(1).strip()

    # Try single-line without quotes (but NOT > or >- indicators)
    single_nq = re.search(
        rf'^{field_name}:\s+(.+)$',
        fm_text, re.MULTILINE
    )
    if single_nq:
        val = single_nq.group(1).strip()
        if val not in ('>', '>-', '|', '|-'):
            return val

    # Handle multiline: field: > or field: >-
    multi_match = re.search(
        rf'^{field_name}:\s*[>|]-?\s*$',
        fm_text, re.MULTILINE
    )
    if multi_match:
        start = multi_match.end()
        lines = fm_text[start:].split('\n')
        collected = []
        for line in lines:
            # Stop at next field (non-indented, has colon) or empty after content
            if line and not line[0].isspace():
                break
            stripped = line.strip()
            if stripped:
                collected.append(stripped)
            elif collected:
                # Empty line after content = paragraph break, stop
                collected.append('')
        return ' '.join(l for l in collected if l).strip()

    return ""


for sf in skill_files:
    skill_slug = os.path.basename(os.path.dirname(sf))
    if skill_slug == "skills":
        continue

    with open(sf, 'r', encoding='utf-8') as f:
        content = f.read()

    fm_match = re.search(r'^---\s*\n(.*?)\n---', content, re.DOTALL)
    description = ""
    name = skill_slug
    if fm_match:
        fm = fm_match.group(1)
        description = parse_yaml_field(fm, 'description')
        parsed_name = parse_yaml_field(fm, 'name')
        if parsed_name:
            name = parsed_name

    if not name or name == skill_slug:
        name = skill_slug
    # Special fix for alternate naming
    if name == 'react:components':
        name = 'frontend-react-components'

    body = re.sub(r'^---\s*\n.*?\n---\s*\n', '', content, flags=re.DOTALL)
    paragraphs = [
        p.strip() for p in body.split('\n\n')
        if p.strip() and not p.strip().startswith('#') and not p.strip().startswith('>')
    ]
    purpose = paragraphs[0] if paragraphs else description
    if len(purpose) > 100:
        purpose = purpose[:97] + "..."

    cat = name.split('-')[0] if '-' in name else 'other'

    skills[name] = {
        'name': name,
        'slug': skill_slug,
        'description': description,
        'category': cat,
        'purpose': purpose.replace('\n', ' '),
        'body': body,
        'upstream': set(),
        'downstream': set(),
        'assistants': set(),
    }

all_skill_names = list(skills.keys())

# --- Detect relationships from body text ---
for name, s in skills.items():
    body = s['body']
    for other in all_skill_names:
        if other == name:
            continue
        if re.search(rf'invoke\s+[`]?{re.escape(other)}[`]?|proceed to\s+[`]?{re.escape(other)}[`]?', body, re.IGNORECASE):
            s['downstream'].add(other)
            skills[other]['upstream'].add(name)
        if re.search(rf'\b{re.escape(other)}\b', body):
            if other not in s['downstream'] and other not in s['upstream']:
                s['assistants'].add(other)

# --- Apply universal + domain rules ---
for name, s in skills.items():
    is_workflow = name.startswith('workflow-')
    if is_workflow and name != 'memory-evolving':
        s['upstream'].add('memory-evolving')
        if 'memory-evolving' in skills:
            skills['memory-evolving']['downstream'].add(name)
        s['downstream'].add('memory-evolving')
        if 'memory-evolving' in skills:
            skills['memory-evolving']['upstream'].add(name)

    if name in ['workflow-aidlc', 'workflow-tdd']:
        s['upstream'].add('workflow-brainstorming')
        if 'workflow-brainstorming' in skills:
            skills['workflow-brainstorming']['downstream'].add(name)

    code_workflows = [
        'workflow-aidlc', 'workflow-tdd', 'workflow-bugfix',
        'workflow-springboot-tdd', 'workflow-ralph-loop', 'workflow-verification-loop'
    ]
    if name in code_workflows:
        s['downstream'].add('workflow-verification-gate')
        if 'workflow-verification-gate' in skills:
            skills['workflow-verification-gate']['upstream'].add(name)

    is_springboot = any(k in name for k in ['springboot', 'java', 'jpa'])
    if is_springboot:
        for a in ['backend-springboot-patterns', 'backend-java-standards', 'backend-jpa-patterns', 'backend-springboot-security']:
            if a in skills and a != name:
                s['assistants'].add(a)
    if 'frontend' in name or s['category'] == 'frontend':
        for a in ['frontend-shadcn-ui', 'design-frontend']:
            if a in skills and a != name:
                s['assistants'].add(a)
    if 'test' in name.lower() or name == 'workflow-tdd':
        for a in ['workflow-tdd', 'testing-e2e']:
            if a in skills and a != name:
                s['assistants'].add(a)
    if 'docker' in name.lower() or s['category'] == 'devops':
        for a in ['devops-docker', 'devops-git']:
            if a in skills and a != name:
                s['assistants'].add(a)
    if 'security' in name.lower():
        for a in ['security-review', 'security-scan']:
            if a in skills and a != name:
                s['assistants'].add(a)
    if 'docs' in name.lower():
        for a in ['docs-pdf', 'docs-docx', 'docs-pptx']:
            if a in skills and a != name:
                s['assistants'].add(a)
    if 'design' in name.lower() or 'stitch' in name.lower() or s['category'] == 'design':
        for a in ['design-stitch', 'design-taste', 'design-enhance-prompt']:
            if a in skills and a != name:
                s['assistants'].add(a)


def get_display_desc(s, max_len=0):
    """Get the best available description for a skill, preferring description over purpose."""
    desc = s['description'] or s['purpose'] or s['name']
    if max_len and len(desc) > max_len:
        desc = desc[:max_len - 3] + "..."
    return desc.replace('|', '∣')  # avoid breaking markdown tables


# --- Generate output ---
now = datetime.now().strftime("%Y-%m-%d %H:%M")
lines = [
    "# Skill Chain Map\n",
    f"> Auto-generated by `tools-skill-chain`. Last updated: {now}.",
    "> Run this skill again after adding, removing, or modifying skills.\n",
    "## Skill Inventory\n",
    "| # | Skill | Category | Purpose |",
    "|---|-------|----------|---------|"
]
sorted_skills = sorted(skills.keys())
categories = set()
for i, name in enumerate(sorted_skills):
    s = skills[name]
    cat = s['category']
    categories.add(cat)
    purp = get_display_desc(s, max_len=120)
    lines.append(f"| {i+1} | `{name}` | {cat} | {purp} |")

lines.append(f"\n**Total: {len(skills)} skills across {len(categories)} categories**\n")

# --- Mermaid diagram ---
lines.append("## Dependency Graph\n\n```mermaid\ngraph LR")
workflow_skills = [n for n in sorted_skills if n.startswith('workflow-')]
support_skills = ['memory-evolving', 'security-review', 'security-scan']

lines.append("    subgraph Workflow")
for w in workflow_skills:
    node_id = w.replace('-', '_')
    lines.append(f'        {node_id}["{w}"]')
lines.append("    end\n")

lines.append("    subgraph Support")
for ss in support_skills:
    if ss in skills:
        node_id = ss.replace('-', '_')
        lines.append(f'        {node_id}["{ss}"]')
lines.append("    end\n")

edges = set()
for name in sorted_skills:
    s = skills[name]
    for d in s['downstream']:
        edges.add(f"    {name.replace('-','_')} -->|next| {d.replace('-','_')}")
    for a in s['assistants']:
        if a in support_skills and name in workflow_skills:
            edges.add(f"    {a.replace('-','_')} -.->|support| {name.replace('-','_')}")

for e in sorted(list(edges)):
    lines.append(e)
lines.append("```\n")

# --- Chain Details ---
lines.append("## Chain Details\n")
orphan_skills = []
total_relationships = 0
for name in sorted_skills:
    s = skills[name]
    up = s['upstream']
    down = s['downstream']
    ast = s['assistants']

    total_relationships += len(up) + len(down) + len(ast)
    if not up and not down and not ast:
        orphan_skills.append(name)
        continue

    lines.append(f"### {name}\n")
    lines.append("| Direction | Skill | When |")
    lines.append("|-----------|-------|------|")
    for u in sorted(list(up)):
        lines.append(f"| ⬆️ Upstream | `{u}` | Before `{name}` |")
    for d in sorted(list(down)):
        lines.append(f"| ⬇️ Downstream | `{d}` | After `{name}` |")
    for a in sorted(list(ast)):
        lines.append(f"| 🔧 Assistant | `{a}` | During `{name}` |")
    lines.append("")

# --- Category Groups ---
lines.append("## Category Groups\n")
cat_groups = {}
for name in sorted_skills:
    cat_groups.setdefault(skills[name]['category'], []).append(name)

for cat in sorted(cat_groups.keys()):
    lines.append(f"### {cat}-*")
    for name in sorted(cat_groups[cat]):
        desc = get_display_desc(skills[name])
        lines.append(f"- `{name}` — {desc}")
    lines.append("")

# --- Orphan Skills ---
lines.append("## Orphan Skills\n")
lines.append("Skills with no detected relationships (may need manual chain definition):\n")
if orphan_skills:
    for o in orphan_skills:
        desc = get_display_desc(skills[o])
        lines.append(f"- `{o}` — {desc}")
else:
    lines.append("_No orphan skills detected._")

# --- Write output ---
output_str = "\n".join(lines) + "\n"

output_path = os.path.join(skills_dir, 'skill-chain.md')
with open(output_path, 'w', encoding='utf-8') as f:
    f.write(output_str)

print(f"Total skills found: {len(skills)}")
print(f"Total relationships mapped: {total_relationships}")
print(f"Orphan skills: {len(orphan_skills)}")
if orphan_skills:
    for o in orphan_skills:
        print(f"  - {o}")

# Verify: check for broken descriptions
broken = [n for n, s in skills.items() if s['description'] in ('', '>', '>-', '|', '|-')]
if broken:
    print(f"\n⚠ Skills with empty/broken descriptions ({len(broken)}):")
    for b in broken:
        print(f"  - {b}")
else:
    print("\n✅ All skills have valid descriptions.")
