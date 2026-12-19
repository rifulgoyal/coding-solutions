# AlgoMaster: Length of Last Word
# Problem ID: length-of-last-word
# Difficulty: Easy
# Main topic: Other
# Language: python
# Verdict: Accepted (10/10 tests)
# Runtime: 0.27 ms | Memory: 12.72 MB
# Source: https://algomaster.io/learn/dsa/length-of-last-word
#

class Solution:
    def lengthOfLastWord(self, s: str) -> int:
        count = 0
        s = s.strip()
        for i in range(1,len(s)+1):
            if s[-i] == " ":
                break
            count  += 1
        return count