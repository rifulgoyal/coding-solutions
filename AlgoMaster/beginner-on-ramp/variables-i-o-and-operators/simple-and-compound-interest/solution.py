class Solution:
    def interest(self, principal: float, rate: float, time: float) -> list[float]:
        s = ( principal * rate * time )/ 100
        c = principal * (1 + rate/100) ** time - principal
        return [round(s,2) , round(c,2)]
