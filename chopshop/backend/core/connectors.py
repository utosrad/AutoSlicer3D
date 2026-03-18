from __future__ import annotations

"""
Connector generation utilities.

Defaults (from CLAUDE.md):
- Dovetail connectors as default joint type.
- 0.2mm clearance on female joints for FDM tolerances.
"""

from dataclasses import dataclass
from typing import Tuple

import numpy as np
import trimesh


DEFAULT_CLEARANCE_MM = 0.2


@dataclass
class DovetailSpec:
    width_mm: float
    height_mm: float
    length_mm: float
    clearance_mm: float = DEFAULT_CLEARANCE_MM


def make_dovetail_pair(
    origin_a: np.ndarray,
    origin_b: np.ndarray,
    spec: DovetailSpec,
) -> Tuple[trimesh.Trimesh, trimesh.Trimesh]:
    """
    Placeholder for dovetail geometry.

    Returns simple cubes for now so that the rest of the pipeline can be wired
    and tested without final connector geometry.
    """
    if origin_a.shape != (3,) or origin_b.shape != (3,):
        raise ValueError("origin vectors must be 3D")

    size = (spec.width_mm, spec.height_mm, spec.length_mm)
    male = trimesh.creation.box(extents=size)
    female = trimesh.creation.box(extents=size)

    male.apply_translation(origin_a)
    female.apply_translation(origin_b)

    return male, female

