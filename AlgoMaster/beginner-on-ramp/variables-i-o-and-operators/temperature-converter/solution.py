class Solution:
    def convert(self, temp: float, scale: str) -> float:
        if scale == "C":
            result = temp * 9 / 5 + 32
            return round(result, 2)
        else:
            result = (temp - 32) * 5 / 9
            return round(result, 2)
