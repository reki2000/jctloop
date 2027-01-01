import unittest
from shapely.affinity import rotate
from shapely.geometry import Polygon, box
from building_clearance import road_fragment


class ClearanceTest(unittest.TestCase):
    def test_parallel_strip_and_corner(self):
        floor = box(0, 0, 40, 24)
        for piece in (box(0, 0, 40, 3), Polygon([(0, 0), (40, 0), (0, 5)])):
            for angle in (0, 37, 90):
                self.assertTrue(road_fragment(rotate(floor, angle, origin=(0, 0)),
                                              rotate(piece, angle, origin=(0, 0)), 60))

    def test_original_narrow_lot(self):
        narrow = box(0, 0, 25, 4)
        self.assertFalse(road_fragment(narrow, narrow, 50))
        self.assertFalse(road_fragment(narrow, box(0, 0, 25, 3.3), 50))

    def test_low_shop_and_high_rise(self):
        floor = box(0, 0, 30, 22)
        piece = box(0, 0, 30, 8)
        self.assertFalse(road_fragment(floor, piece, 9))
        self.assertTrue(road_fragment(floor, piece, 80))
        self.assertFalse(road_fragment(floor, box(0, 0, 30, 16), 80))


if __name__ == '__main__':
    unittest.main()
