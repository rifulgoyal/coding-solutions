class Solution:
    def classify(self, n: int) -> str:
        match n:
            case n if n > 0:
                return "Positive"
            case n if n < 0:
                return "Negative"
            case n if n == 0 :
                return "Zero"
