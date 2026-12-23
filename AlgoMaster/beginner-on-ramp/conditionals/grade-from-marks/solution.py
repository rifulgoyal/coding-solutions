class Solution:
    def grade(self, marks: int) -> str:
      match marks:
        case n if n >= 90:
            return "A"
        case n if 80 <= n <= 89:
            return "B"
        case n if 70 <= n <= 79:
            return "C"
        case n if 60 <= n <= 69:
            return "D"
        case n if n <= 60:
            return "F"
