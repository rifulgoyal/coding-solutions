class Solution:
    def findMissingRanges(self, nums: List[int], lower: int, upper: int) -> List[List[int]]:
        def ran(a,b):
            return [a+1,b-1]
        res = []
        if nums == []:
            res.append([lower,upper])
            return res
        if nums[0] != lower:
            res.append(ran(lower-1,nums[0]))
        
        for i in range(len(nums)-1):
            
            if not nums[i+1]-nums[i] == 1:
                res.append(ran(nums[i],nums[i+1]))
        if nums[-1] != upper:
            last = ran(nums[-1],upper+1)
            res.append(last)
        
        return res
