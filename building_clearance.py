"""Reject thin remnants created by reserving road space, in metres."""

def road_fragment(original, remaining, height):
    # Untouched narrow lots and incidental corner cuts are real geometry.
    if remaining.area >= original.area * .90:
        return False
    # A circle inside the polygon measures usable thickness independently
    # of rotation, unlike an axis-aligned box around a diagonal or L shape.
    diameter = min(12., max(5., height / 3))
    if not remaining.buffer(-diameter / 2).is_empty:
        return False
    # Preserve a naturally narrow floor if it lost less than a quarter.
    return (remaining.area < original.area * .75 or
            not original.buffer(-diameter / 2).is_empty)
