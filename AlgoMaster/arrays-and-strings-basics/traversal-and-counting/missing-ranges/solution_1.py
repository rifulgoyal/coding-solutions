class Solution:
    def findMissingRanges(self, nums: List[int], lower: int, upper: int) -> List[List[int]]:
        def ran(a,b):
            return [a+1,b-1]
        res = [] # Result array

        if nums == []: # Empty array check 
            res.append([lower,upper])
            return res

        if lower < nums[0]: # Lower boundary check
            res.append([lower,nums[0]-1])
        
        for i in range(len(nums)-1): # In between gaps
            if not nums[i+1]-nums[i] == 1:
                res.append(ran(nums[i],nums[i+1]))

        if nums[-1] < upper: # Upper boundary check
            res.append([nums[-1]+1,upper])
        
        return res
