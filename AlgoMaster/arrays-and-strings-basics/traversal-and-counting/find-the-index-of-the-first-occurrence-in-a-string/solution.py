class Solution:
    def strStr(self, haystack: str, needle: str) -> int:
        
        
        if len(needle) > len(haystack):
            return -1
        
        
        for s in range(len(haystack)-len(needle)+1):
            if haystack[s:(s+len(needle))] == needle:
                
                return s
        
        return -1
