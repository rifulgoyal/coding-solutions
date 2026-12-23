class Solution:
    def isValidTriangle(self, a: float, b: float, c: float) -> bool:
        s = (a + b > c) + (b + c > a) + (c + a > b)
        if s == 3:
            return True
