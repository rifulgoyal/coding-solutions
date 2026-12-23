class Solution:
    def divide(self, dividend: int, divisor: int) -> list[int]:
        return [(dividend//divisor), dividend % divisor]
