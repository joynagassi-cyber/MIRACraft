#!/usr/bin/env python3
"""Merge partial page JSONL OCR runs into a text-free coverage report.

Input JSONL contains full source text and must remain in a private temp folder.
Only page numbers, methods, lengths, confidence, hashes and counts are written.
"""
from __future__ import annotations

import argparse
import json
from collections import Counter
from pathlib import Path
from typing import Any


def rank(row: dict[str, Any]) -> tuple[int, int, float]:
    """Prefer an OCR attempt, then more returned characters, then confidence."""
    return (
        int(bool(row.get("ocr_attempted"))),
        int(row.get("final_chars", 0)),
        float(row.get("ocr_mean_confidence") or 0),
    )


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--native-report", type=Path, required=True,
                        help="Completed native coverage-report.json")
    parser.add_argument("--run", type=Path, action="append", required=True,
                        help="Private pages.jsonl from one extraction run; repeatable")
    parser.add_argument("--output", type=Path, required=True,
                        help="Text-free JSON coverage report")
    parser.add_argument("--markdown", type=Path, required=True,
                        help="Human-readable summary report")
    args = parser.parse_args()

    native = json.loads(args.native_report.read_text(encoding="utf-8"))
    page_map: dict[tuple[str, int], dict[str, Any]] = {}
    conflicts: list[tuple[str, int]] = []
    for run_path in args.run:
        with run_path.open(encoding="utf-8") as stream:
            for line in stream:
                row = json.loads(line)
                key = (row["source_file"], int(row["pdf_page"]))
                old = page_map.get(key)
                if old and old.get("source_sha256") != row.get("source_sha256"):
                    raise SystemExit(f"Empreintes différentes pour {key[0]} p.{key[1]}")
                if old and old.get("ocr_attempted") and row.get("ocr_attempted"):
                    conflicts.append(key)
                if old is None or rank(row) > rank(old):
                    page_map[key] = row

    docs: list[dict[str, Any]] = []
    totals = Counter()
    for base_doc in native["documents"]:
        if base_doc.get("error"):
            raise SystemExit(f"Échec Docling natif: {base_doc.get('source_file')}")
        filename = base_doc["source_file"]
        merged_pages: list[dict[str, Any]] = []
        counts = Counter()
        for base_page in base_doc["pages"]:
            page_no = int(base_page["pdf_page"])
            row = page_map.get((filename, page_no))
            if row is None:
                raise SystemExit(f"Page manquante dans les runs OCR: {filename} p.{page_no}")
            if row.get("source_sha256") != base_doc.get("source_sha256"):
                raise SystemExit(f"Empreinte différente du rapport natif: {filename}")
            final_chars = int(row.get("final_chars", 0))
            coverage = "covered_text" if final_chars >= 40 else (
                "sparse_text_only" if final_chars else "no_text_detected"
            )
            page = {
                "pdf_page": page_no,
                "method": row["method"],
                "coverage_state": coverage,
                "native_chars": int(row.get("native_chars", 0)),
                "final_chars": final_chars,
                "ocr_attempted": bool(row.get("ocr_attempted")),
                "ocr_mean_confidence": row.get("ocr_mean_confidence"),
            }
            merged_pages.append(page)
            counts[coverage] += 1
            counts["ocr_attempted"] += int(page["ocr_attempted"])
            counts["native_text"] += int(page["native_chars"] > 0)
            counts["ocr_text_retained"] += int(page["method"] == "ocr_rapidocr")
            counts["native_kept_after_ocr_check"] += int(page["method"] == "native_plus_ocr_checked")
            counts["ocr_no_text"] += int(page["method"] == "ocr_no_text_detected")
            counts["low_confidence_ocr"] += int(
                page["ocr_mean_confidence"] is not None
                and page["ocr_mean_confidence"] < 0.8
            )
        native_pages = len(merged_pages)
        doc = {key: base_doc.get(key) for key in (
            "source_id", "source_ids", "source_file", "source_sha256",
            "docling_status", "page_count_pdfium", "page_count_docling",
            "page_accounting_complete",
        )}
        doc.update({
            "native_text_pages": counts["native_text"],
            "covered_text_pages": counts["covered_text"],
            "sparse_text_pages": counts["sparse_text_only"],
            "no_text_detected_pages": counts["no_text_detected"],
            "ocr_attempted_pages": counts["ocr_attempted"],
            "ocr_text_retained_pages": counts["ocr_text_retained"],
            "native_kept_after_ocr_check_pages": counts["native_kept_after_ocr_check"],
            "ocr_no_text_pages": counts["ocr_no_text"],
            "low_confidence_ocr_pages_below_0_8": counts["low_confidence_ocr"],
            "ocr_pending_pages": [p["pdf_page"] for p in merged_pages
                                  if p["native_chars"] < 40 and not p["ocr_attempted"]],
            "pages_requiring_visual_review": [p["pdf_page"] for p in merged_pages
                if p["coverage_state"] != "covered_text"
                or (p["ocr_mean_confidence"] is not None and p["ocr_mean_confidence"] < 0.8)],
            "ocr_coverage_complete": all(p["native_chars"] >= 40 or p["ocr_attempted"]
                                          for p in merged_pages),
            "pages": merged_pages,
        })
        docs.append(doc)
        totals["pages"] += native_pages
        for key in ("native_text", "covered_text", "sparse_text_only", "no_text_detected",
                    "ocr_attempted", "ocr_text_retained", "native_kept_after_ocr_check",
                    "ocr_no_text", "low_confidence_ocr"):
            totals[key] += counts[key]

    seen = {(d["source_file"], p["pdf_page"]) for d in docs for p in d["pages"]}
    unexpected = set(page_map) - seen
    if unexpected:
        raise SystemExit(f"Pages de sources inattendues: {sorted(unexpected)[:5]}")
    if conflicts:
        raise SystemExit(f"OCR différent tenté plusieurs fois sur {len(conflicts)} pages; à arbitrer.")

    summary = {
        "files_extracted": len(docs),
        "files_with_extraction_errors": 0,
        "pdf_pages_accounted": totals["pages"],
        "pages_with_native_text": totals["native_text"],
        "pages_meeting_40_char_threshold_after_ocr": totals["covered_text"],
        "pages_with_sparse_text_after_ocr": totals["sparse_text_only"],
        "pages_with_no_text_detected_after_ocr": totals["no_text_detected"],
        "ocr_pages_attempted": totals["ocr_attempted"],
        "ocr_pages_with_ocr_text_selected": totals["ocr_text_retained"],
        "native_text_kept_after_ocr_check": totals["native_kept_after_ocr_check"],
        "ocr_pages_returning_no_text": totals["ocr_no_text"],
        "ocr_pages_below_0_8_mean_confidence": totals["low_confidence_ocr"],
        "pages_still_pending_ocr": sum(len(d["ocr_pending_pages"]) for d in docs),
        "pages_requiring_visual_review": sum(len(d["pages_requiring_visual_review"]) for d in docs),
        "full_page_accounting_documents": sum(bool(d["page_accounting_complete"]) for d in docs),
    }
    report = {
        "schema_version": "1.0",
        "generated_by": "merge_ocr_reports.py; Docling native + PDFium/RapidOCR",
        "generated_from": "Private local page JSONL runs; source text excluded from this report",
        "policy": {
            "text_threshold_chars": 40,
            "coverage_means": "text-length threshold only, not semantic correctness or complete visual transcription",
            "ocr": "attempted on every Docling-accounted page with fewer than 40 native characters",
            "confidence": "RapidOCR mean confidence is an engine signal, not human accuracy validation",
            "visual_review_confidence_flag_threshold": 0.8,
            "private_text": "Full extracted text remains in /tmp and is not committed",
        },
        "summary": summary,
        "documents": docs,
    }
    args.output.parent.mkdir(parents=True, exist_ok=True)
    args.output.write_text(json.dumps(report, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")

    lines = [
        "# Couverture Docling + RapidOCR du corpus MIRACraft", "",
        f"Passe native + OCR terminée sur **{summary['files_extracted']} PDF uniques** et **{summary['pdf_pages_accounted']} pages**. Le rapport ne contient aucun texte source.", "",
        "## Synthèse", "",
        "| Mesure | Résultat |", "|---|---:|",
        f"| Pages avec texte natif | {summary['pages_with_native_text']} |",
        f"| Pages ≥ 40 caractères après OCR (seuil indicatif) | {summary['pages_meeting_40_char_threshold_after_ocr']} |",
        f"| Pages au texte sparse après OCR (<40 caractères) | {summary['pages_with_sparse_text_after_ocr']} |",
        f"| Pages sans texte détecté après OCR | {summary['pages_with_no_text_detected_after_ocr']} |",
        f"| Pages OCR tentées | {summary['ocr_pages_attempted']} |",
        f"| Pages où le texte OCR a été retenu | {summary['ocr_pages_with_ocr_text_selected']} |",
        f"| OCR vérifié mais texte natif conservé | {summary['native_text_kept_after_ocr_check']} |",
        f"| OCR sans texte retourné | {summary['ocr_pages_returning_no_text']} |",
        f"| Pages nécessitant encore un examen visuel | {summary['pages_requiring_visual_review']} |",
        "",
        "Le seuil de 40 caractères est un indicateur technique, pas une validation de qualité. L’OCR peut mal lire ou omettre tableaux, légendes, texte décoratif, accents et relations spatiales. Les scores RapidOCR ne sont pas des taux d’exactitude. Les pages sparse, vides, à faible confiance et les passages utilisés dans les fiches doivent être relus sur l’image avant approbation. Les numéros sont des numéros PDF (position physique), pas des folios imprimés.",
        "", "## Détail par source", "",
        "| PDF | Pages | Texte natif | ≥40 après OCR | Sparse | Sans texte | OCR tenté | OCR vide | Revue visuelle | SHA-256 |",
        "|---|---:|---:|---:|---:|---:|---:|---:|---:|---|",
    ]
    for doc in docs:
        pages = doc["pages"]
        visual = len(doc["pages_requiring_visual_review"])
        lines.append(
            f"| `{doc['source_file']}` | {len(pages)} | {doc['native_text_pages']} | "
            f"{doc['covered_text_pages']} | {doc['sparse_text_pages']} | "
            f"{doc['no_text_detected_pages']} | {doc['ocr_attempted_pages']} | "
            f"{doc['ocr_no_text_pages']} | {visual} | `{doc['source_sha256']}` |"
        )
    lines += [
        "", "Les listes exhaustives de pages et méthodes par page sont dans [`docling-page-coverage.json`](docling-page-coverage.json). Les JSONL de texte intégral restent dans le stockage temporaire local et ne doivent pas être publiés.", "",
    ]
    args.markdown.write_text("\n".join(lines), encoding="utf-8")
    print(json.dumps(summary, ensure_ascii=False, indent=2))
    print(f"JSON report: {args.output}")
    print(f"Markdown report: {args.markdown}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
