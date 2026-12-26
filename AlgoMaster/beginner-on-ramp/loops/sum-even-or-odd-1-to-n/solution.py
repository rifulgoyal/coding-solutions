class Solution:
    def sum_by_parity(self, n: int, parity: str) -> int:
        if parity == "even":
            count = 2
            total = 0
            for i in range(n):
                if count > n:
                    break
                total += count
                count += 2
            return total
        else:
            count = 1
            total = 0
            for i in range(n):
                if count > n:
                    break
                total += count
                count += 2
            return total
