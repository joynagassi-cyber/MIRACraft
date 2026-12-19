#!/usr/bin/env python3
"""Validate source inventory, candidate rule cards, and source references."""
from __future__ import annotations
import json
from pathlib import Path
import yaml
from jsonschema import Draft202012Validator

ROOT = Path(__file__).resolve().parent
manifest = json.loads((ROOT / "sources.json").read_text(encoding="utf-8"))
source_schema = json.loads((ROOT / "source-manifest.schema.json").read_text(encoding="utf-8"))
rule_schema = json.loads((ROOT / "rule-record.schema.json").read_text(encoding="utf-8"))
Draft202012Validator.check_schema(source_schema)
Draft202012Validator.check_schema(rule_schema)
Draft202012Validator(source_schema).validate(manifest)
ids = [item["id"] for item in manifest["sources"]]
if len(ids) != len(set(ids)):
    raise SystemExit("IDs de source dupliqués")
source_ids = set(ids)
cards = sorted((ROOT / "rules").rglob("*.md"))
seen: set[str] = set()
errors: list[str] = []
for path in cards:
    try:
        text = path.read_text(encoding="utf-8")
        if not text.startswith("---\n") or len(text.split("---", 2)) != 3:
            raise ValueError("front matter YAML absent ou incomplet")
        _, raw, body = text.split("---", 2)
        rec = yaml.safe_load(raw)
        validator = Draft202012Validator(rule_schema)
        for error in validator.iter_errors(rec):
            errors.append(f"{path.relative_to(ROOT)}: {'.'.join(map(str,error.path)) or 'frontmatter'}: {error.message}")
        if rec.get("id") in seen:
            errors.append(f"{path.relative_to(ROOT)}: ID de règle dupliqué {rec.get('id')}")
        seen.add(rec.get("id"))
        for ref in rec.get("sources", []):
            if ref.get("source_id") not in source_ids:
                errors.append(f"{path.relative_to(ROOT)}: source inconnue {ref.get('source_id')}")
        for heading in ("## Règle", "## Pourquoi", "## Quand l’appliquer", "## Exceptions et tensions", "## Vérification"):
            if heading not in body:
                errors.append(f"{path.relative_to(ROOT)}: section manquante {heading}")
    except Exception as exc:
        errors.append(f"{path.relative_to(ROOT)}: {type(exc).__name__}: {exc}")
if errors:
    raise SystemExit("\n".join(errors))
print(f"Sources valides: {len(ids)}; IDs uniques.")
print(f"Fiches valides: {len(cards)}; sources référencées connues; candidates non assimilées à des règles approuvées.")
