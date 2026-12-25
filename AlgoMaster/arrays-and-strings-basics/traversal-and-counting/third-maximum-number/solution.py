class Solution:
    def thirdMax(self, nums: List[int]) -> int:
        distinct = []
        for i in nums:
            if not i in distinct:
                distinct.append(i)
        
        if len(distinct) >= 3:
            distinct.sort(reverse=True)
            return distinct[2]
        else:
            distinct.sort()
            return distinct[-1]
