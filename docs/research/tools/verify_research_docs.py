#!/usr/bin/env python3
"""Contrôle d'intégrité documentaire de docs/research/ (R&D MIRACraft).

Vérifie, sans dépendance externe :
  - unicité des identifiants de registre (RND-Q, RND-HYP, RND-PROP, RND-DEC, RND-PD-xx-Cyy) ;
  - existence des liens Markdown locaux ;
  - équilibre des blocs de code ;
  - présence des métadonnées Document / Version / Statut / Date sur les études ;
  - présence des fichiers d'index et de registres attendus ;
  - cohérence entre les études publiées et le registre d'avancement ;
  - existence des identifiants cités (SRC, RND-Q, RND-HYP, RND-PROP, RND-DEC).

Ce script ne prouve pas la qualité de la recherche : uniquement l'intégrité documentaire.
"""
from __future__ import annotations

import os
import re
import sys
from collections import defaultdict
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]  # docs/research
REQUIRED = [
    "README.md",
    "glossary.md",
    "registers/DECISION-REGISTER.md",
    "registers/HYPOTHESIS-REGISTER.md",
    "registers/OPEN-QUESTIONS.md",
    "registers/SOURCE-REGISTER.md",
    "registers/PROGRESS.md",
    "product-design/README.md",
]

ID_PATTERNS = {
    "registre": re.compile(r"^\|\s*(RND-(?:Q|HYP|PROP|DEC)-\d{3})\s*\|"),
    "critère": re.compile(r"^\|\s*`(RND-PD-\d{2}-C\d{2})`\s*\|"),
}


def markdown_files() -> list[Path]:
    return sorted(p for p in ROOT.rglob("*.md"))


def check_structure(errors: list[str]) -> None:
    for rel in REQUIRED:
        if not (ROOT / rel).exists():
            errors.append(f"fichier requis absent : {rel}")


def check_ids(files: list[Path], errors: list[str]) -> int:
    seen: dict[str, list[str]] = defaultdict(list)
    total = 0
    for path in files:
        rel = str(path.relative_to(ROOT))
        for no, line in enumerate(path.read_text(encoding="utf-8").splitlines(), 1):
            for kind, pattern in ID_PATTERNS.items():
                match = pattern.match(line)
                if match:
                    seen[match.group(1)].append(f"{rel}:{no}")
                    total += 1
    for ident, places in sorted(seen.items()):
        if len(places) > 1:
            errors.append(f"identifiant dupliqué {ident} : {', '.join(places)}")
    return total


def check_links(files: list[Path], errors: list[str]) -> int:
    checked = 0
    for path in files:
        for no, line in enumerate(path.read_text(encoding="utf-8").splitlines(), 1):
            for target in re.findall(r"\]\(([^)]+)\)", line):
                if target.startswith(("http://", "https://", "mailto:", "#")):
                    continue
                target = target.split("#", 1)[0]
                if not target:
                    continue
                checked += 1
                resolved = (path.parent / target).resolve()
                if not resolved.exists():
                    errors.append(f"lien local cassé {path.relative_to(ROOT)}:{no} → {target}")
    return checked


def check_fences(files: list[Path], errors: list[str]) -> None:
    for path in files:
        fences = sum(
            1
            for line in path.read_text(encoding="utf-8").splitlines()
            if line.strip().startswith("```")
        )
        if fences % 2:
            errors.append(f"blocs de code non équilibrés : {path.relative_to(ROOT)}")


def check_study_metadata(files: list[Path], errors: list[str]) -> list[str]:
    studies = sorted(ROOT.glob("*/studies/RND-*.md"))
    required = ("**Document :**", "**Version :**", "**Statut :**", "**Date :**")
    for study in studies:
        text = study.read_text(encoding="utf-8")
        for field in required:
            if field not in text:
                errors.append(f"métadonnée absente {field} dans {study.relative_to(ROOT)}")
    # « RND-PD-01-product-modeling-peg.md » → « RND-PD-01 »
    return ["-".join(p.name.split("-", 3)[:3]).upper().replace(".MD", "") for p in studies]


def check_references(files: list[Path], errors: list[str]) -> int:
    """Tout identifiant cité dans le corpus doit exister comme ligne de registre.

    Un identifiant renommé ou supprimé laisse sinon une référence morte, invisible
    à la relecture et au contrôle de liens (qui ne teste que les liens Markdown).
    """
    registers = ROOT / "registers"
    defined: set[str] = set()
    for reg in registers.glob("*.md"):
        for line in reg.read_text(encoding="utf-8").splitlines():
            match = re.match(r"^\|\s*([A-Z]+-[A-Z0-9-]*\d+)\s*\|", line)
            if match:
                defined.add(match.group(1))
    pattern = re.compile(r"\b((?:SRC|RND-Q|RND-HYP|RND-PROP|RND-DEC)-\d{3})\b")
    cited = 0
    for path in files:
        for no, line in enumerate(path.read_text(encoding="utf-8").splitlines(), 1):
            for ident in pattern.findall(line):
                cited += 1
                if ident not in defined:
                    errors.append(
                        f"référence à un identifiant absent du registre : {ident} "
                        f"({path.relative_to(ROOT)}:{no})"
                    )
    return cited


def check_progress(errors: list[str], published: list[str]) -> None:
    progress = (ROOT / "registers" / "PROGRESS.md").read_text(encoding="utf-8")
    for study in published:
        if study not in progress:
            errors.append(f"étude {study} absente du registre d'avancement (PROGRESS.md)")


def main() -> int:
    files = markdown_files()
    errors: list[str] = []
    check_structure(errors)
    total_ids = check_ids(files, errors)
    links = check_links(files, errors)
    check_fences(files, errors)
    cited = check_references(files, errors)
    published = check_study_metadata(files, errors)
    check_progress(errors, published)

    print(f"Fichiers Markdown      : {len(files)}")
    print(f"Identifiants de registre: {total_ids}")
    print(f"Liens locaux vérifiés   : {links}")
    print(f"Identifiants cités      : {cited}")
    print(f"Études publiées         : {len(published)} → {', '.join(published) if published else 'aucune'}")
    if errors:
        print("\nERREURS :")
        for error in errors:
            print(f" - {error}")
        return 1
    print("\nIntégrité documentaire : OK")
    print("Portée : structure, liens, identifiants, métadonnées. Ne prouve pas la qualité de la recherche.")
    return 0


if __name__ == "__main__":
    sys.exit(main())
