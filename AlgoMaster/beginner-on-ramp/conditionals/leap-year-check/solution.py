class Solution:
    def isLeapYear(self, year: int) -> bool:
        if (year % 4 == 0 and (year % 100 != 0 or year % 400 == 0 )):
            return True
        return False
