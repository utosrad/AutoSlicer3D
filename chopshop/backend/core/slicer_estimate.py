from __future__ import annotations

"""
Integration with external slicer (OrcaSlicer CLI) to estimate print time.

Global constraints (from CLAUDE.md):
- OrcaSlicer CLI for time estimates (path configurable).
"""

from dataclasses import dataclass
from pathlib import Path
from typing import Optional
import json
import subprocess


@dataclass
class SlicerEstimate:
    filament_mm: float
    time_seconds: float


def run_orcaslicer_estimate(
    input_stl: Path,
    orcaslicer_path: Path,
    profile_name: Optional[str] = None,
) -> SlicerEstimate:
    """
    Thin wrapper around OrcaSlicer CLI.

    This is deliberately minimal and will be refined once the exact CLI
    flags are confirmed. It expects OrcaSlicer to output a JSON summary.
    """
    if not input_stl.is_file():
        raise FileNotFoundError(input_stl)

    cmd = [str(orcaslicer_path), "--estimate", str(input_stl)]
    if profile_name:
        cmd += ["--profile", profile_name]

    proc = subprocess.run(
        cmd,
        check=True,
        stdout=subprocess.PIPE,
        stderr=subprocess.PIPE,
        text=True,
    )

    try:
        data = json.loads(proc.stdout)
    except json.JSONDecodeError as exc:
        raise RuntimeError(f"Failed to parse OrcaSlicer output: {exc}") from exc

    return SlicerEstimate(
        filament_mm=float(data.get("filament_mm", 0.0)),
        time_seconds=float(data.get("time_s", 0.0)),
    )

