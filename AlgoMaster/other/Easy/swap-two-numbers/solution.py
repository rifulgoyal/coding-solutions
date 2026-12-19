# AlgoMaster: Swap Two Numbers
# Problem ID: swap-two-numbers
# Difficulty: Easy
# Main topic: Other
# Language: python
# Verdict: Accepted (50/50 tests)
# Runtime: 1.13 ms | Memory: 12.84 MB
# Source: https://algomaster.io/learn/dsa/swap-two-numbers
#

class Solution:
    def swap(self, a: int, b: int) -> list[int]:
        a, b = b, a
        return [a, b]