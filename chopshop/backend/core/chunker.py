from __future__ import annotations

"""
Mesh chunking core logic.

Constraints from global CLAUDE.md:
- Target printer: Bambu Lab A1 Mini (180x180x180mm build volume)
- Use 170x170x170mm as effective max chunk size (10mm margin)
- Dovetail connectors as default joint type
- 0.2mm tolerance on female joints

This module will expose a `chunk_mesh` API that takes a watertight mesh
and returns per-chunk meshes plus connector metadata.
"""

from dataclasses import dataclass
from typing import List, Tuple

import numpy as np
import trimesh


MAX_BUILD_CUBE_MM = 170.0


@dataclass
class ChunkMetadata:
    id: str
    transform: np.ndarray
    connector_pairs: List[Tuple[int, int]]


def chunk_mesh(mesh: trimesh.Trimesh) -> List[ChunkMetadata]:
    """
    Placeholder implementation for initial scaffolding.

    For now we just wrap the whole mesh in a single chunk; later this will
    implement real spatial partitioning and dovetail placement.
    """
    if mesh is None:
        raise ValueError("mesh must not be None")

    identity = np.eye(4, dtype=float)
    return [
        ChunkMetadata(
            id="chunk_0",
            transform=identity,
            connector_pairs=[],
        )
    ]

