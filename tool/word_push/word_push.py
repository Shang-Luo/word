from __future__ import annotations

import argparse
import json
import re
import zipfile
from datetime import datetime
from pathlib import Path
from typing import Any
from xml.etree import ElementTree as ET


ROOT_DIR = Path(__file__).resolve().parents[2]
DEFAULT_INPUT = ROOT_DIR / "words.xlsx"
DEFAULT_OUTPUT = ROOT_DIR / "data" / "words.json"

NS = {
    "main": "http://schemas.openxmlformats.org/spreadsheetml/2006/main",
    "rel": "http://schemas.openxmlformats.org/officeDocument/2006/relationships",
    "pkgrel": "http://schemas.openxmlformats.org/package/2006/relationships",
}

HEADER_ALIASES = {
    "id": {"id", "序号", "编号", "index"},
    "word": {"word", "单词", "词汇", "英文"},
    "phonetic": {"phonetic", "音标", "发音"},
    "meaning": {"meaning", "释义", "中文", "词义", "解释"},
    "example": {"example", "例句", "示例"},
    "status": {"status", "状态"},
    "created_at": {"created_at", "创建时间", "导入时间"},
}


def normalize_header(value: str) -> str:
    return re.sub(r"\s+", "", value.strip()).lower()


def column_to_index(cell_ref: str) -> int:
    letters = "".join(ch for ch in cell_ref if ch.isalpha()).upper()
    result = 0
    for char in letters:
        result = result * 26 + (ord(char) - ord("A") + 1)
    return result - 1


def get_sheet_path(archive: zipfile.ZipFile, sheet_name: str | None = None) -> str:
    workbook_xml = ET.fromstring(archive.read("xl/workbook.xml"))
    workbook_rels_xml = ET.fromstring(archive.read("xl/_rels/workbook.xml.rels"))

    rel_map: dict[str, str] = {}
    for relationship in workbook_rels_xml.findall("pkgrel:Relationship", NS):
        rel_map[relationship.attrib["Id"]] = relationship.attrib["Target"]

    sheets = workbook_xml.find("main:sheets", NS)
    if sheets is None:
        raise ValueError("No sheets found in workbook")

    selected_sheet = None
    for sheet in sheets.findall("main:sheet", NS):
        if sheet_name is None or sheet.attrib.get("name") == sheet_name:
            selected_sheet = sheet
            break

    if selected_sheet is None:
        raise ValueError(f"Sheet not found: {sheet_name}")

    relationship_id = selected_sheet.attrib.get(f"{{{NS['rel']}}}id")
    if not relationship_id or relationship_id not in rel_map:
        raise ValueError("Worksheet relationship is missing")

    target = rel_map[relationship_id].replace("\\", "/")
    if target.startswith("/"):
        return target.lstrip("/")
    if target.startswith("xl/"):
        return target
    return f"xl/{target}"


def load_shared_strings(archive: zipfile.ZipFile) -> list[str]:
    if "xl/sharedStrings.xml" not in archive.namelist():
        return []

    root = ET.fromstring(archive.read("xl/sharedStrings.xml"))
    values: list[str] = []
    for item in root.findall("main:si", NS):
        text = "".join(node.text or "" for node in item.findall(".//main:t", NS))
        values.append(text)
    return values


def cell_value(cell: ET.Element, shared_strings: list[str]) -> str:
    cell_type = cell.attrib.get("t")
    value_node = cell.find("main:v", NS)
    inline_node = cell.find("main:is", NS)

    if cell_type == "inlineStr" and inline_node is not None:
        return "".join(node.text or "" for node in inline_node.findall(".//main:t", NS))

    if value_node is None:
        return ""

    raw = value_node.text or ""
    if cell_type == "s":
        index = int(raw)
        return shared_strings[index] if 0 <= index < len(shared_strings) else ""
    return raw.strip()


def worksheet_rows(archive: zipfile.ZipFile, sheet_path: str) -> list[dict[int, str]]:
    shared_strings = load_shared_strings(archive)
    root = ET.fromstring(archive.read(sheet_path))
    rows: list[dict[int, str]] = []

    for row in root.findall("main:sheetData/main:row", NS):
        row_map: dict[int, str] = {}
        for cell in row.findall("main:c", NS):
            ref = cell.attrib.get("r", "")
            if not ref:
                continue
            row_map[column_to_index(ref)] = cell_value(cell, shared_strings)
        if row_map:
            rows.append(row_map)
    return rows


def resolve_headers(header_row: dict[int, str]) -> dict[str, int]:
    resolved: dict[str, int] = {}
    normalized = {index: normalize_header(value) for index, value in header_row.items() if value.strip()}

    for field, aliases in HEADER_ALIASES.items():
        alias_set = {normalize_header(alias) for alias in aliases}
        for index, value in normalized.items():
            if value in alias_set:
                resolved[field] = index
                break

    if "word" not in resolved or "meaning" not in resolved:
        raise ValueError("Missing required headers: word/meaning")

    return resolved


def build_entry(row: dict[int, str], headers: dict[str, int], sequence: int, timestamp: str) -> dict[str, Any] | None:
    word = row.get(headers["word"], "").strip()
    if not word:
        return None

    meaning = row.get(headers["meaning"], "").strip()
    phonetic = row.get(headers.get("phonetic", -1), "").strip()
    example = row.get(headers.get("example", -1), "").strip()
    status = row.get(headers.get("status", -1), "").strip() or "new"
    created_at = row.get(headers.get("created_at", -1), "").strip() or timestamp

    raw_id = row.get(headers.get("id", -1), "").strip()
    entry_id = raw_id or str(sequence)

    return {
        "id": entry_id,
        "word": word,
        "phonetic": phonetic,
        "meaning": meaning,
        "example": example,
        "status": status,
        "created_at": created_at,
    }


def convert_xlsx_to_words(input_path: Path, output_path: Path, sheet_name: str | None = None) -> list[dict[str, Any]]:
    timestamp = datetime.now().isoformat()
    with zipfile.ZipFile(input_path) as archive:
        sheet_path = get_sheet_path(archive, sheet_name)
        rows = worksheet_rows(archive, sheet_path)

    if not rows:
        raise ValueError("Worksheet is empty")

    headers = resolve_headers(rows[0])
    entries: list[dict[str, Any]] = []
    for sequence, row in enumerate(rows[1:], start=1):
        entry = build_entry(row, headers, sequence, timestamp)
        if entry is not None:
            entries.append(entry)

    output_path.parent.mkdir(parents=True, exist_ok=True)
    output_path.write_text(json.dumps(entries, ensure_ascii=False, indent=2), encoding="utf-8")
    return entries


def parse_args() -> argparse.Namespace:
    parser = argparse.ArgumentParser(description="Convert words.xlsx into the app JSON format.")
    parser.add_argument("--input", type=Path, default=DEFAULT_INPUT, help="Path to the source xlsx file")
    parser.add_argument("--output", type=Path, default=DEFAULT_OUTPUT, help="Path to the target json file")
    parser.add_argument("--sheet", default=None, help="Optional sheet name. Uses the first sheet by default")
    return parser.parse_args()


def main() -> None:
    args = parse_args()
    entries = convert_xlsx_to_words(args.input.resolve(), args.output.resolve(), args.sheet)
    print(f"Converted {len(entries)} words -> {args.output}")


if __name__ == "__main__":
    main()