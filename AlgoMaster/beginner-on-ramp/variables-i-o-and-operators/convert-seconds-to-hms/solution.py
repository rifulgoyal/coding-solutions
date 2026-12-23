class Solution:
    def seconds_to_hms(self, totalSeconds: int) -> list[int]:
        
        h = totalSeconds//3600
        m = (totalSeconds % 3600) // 60
        s = ((totalSeconds % 3600) % 60)
        
        return [h,m,s]
