class Solution:
    def lengthOfLastWord(self, s: str) -> int:
        count = 0
        s = s.strip()
        for i in range(1,len(s)+1):
            if s[-i] == " ":
                break
            count  += 1
        return count
