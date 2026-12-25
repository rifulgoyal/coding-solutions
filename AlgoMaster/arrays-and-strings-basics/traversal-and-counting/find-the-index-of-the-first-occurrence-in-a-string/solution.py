class Solution:
    def strStr(self, haystack: str, needle: str) -> int:
        
        found = False
        if len(needle) > len(haystack):
            return -1
        
        
        for s in range(len(haystack)-len(needle)+1):
            if haystack[s:(s+len(needle))] == needle:
                found = True
                result = s
                break
        if found:
            return result
        else:
            return -1
