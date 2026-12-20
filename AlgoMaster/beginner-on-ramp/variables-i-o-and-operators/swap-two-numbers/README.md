<div align="center">

# Swap Two Numbers

[![AlgoMaster](https://img.shields.io/badge/AlgoMaster-Course%20problem-2563eb?style=for-the-badge)](https://algomaster.io/learn/dsa/swap-two-numbers)

</div>

## 📝 Problem statement

Given two integers `a` and `b`, return a new array containing the values in swapped order.

### Example 1

**Input:** `a = 5, b = 7`

**Output:** `[7, 5]`

## ⚙️ Constraints

- `-2^31 <= a, b <= 2^31 - 1`
- Values may be negative, zero, or equal.

## 💻 Accepted solution

**Python**

```python
class Solution:
    def swap(self, a: int, b: int) -> list[int]:
        a, b = b, a
        return [a, b]
```

## 📂 Solution files

<!-- SOLUTION-FILES:START -->
- [`solution.py`](./solution.py)
<!-- SOLUTION-FILES:END -->

<details>
<summary>📋 Problem and submission metadata</summary>

| Field | Value |
|---|---|
| **Platform** | AlgoMaster |
| **Platform problem ID** | `swap-two-numbers` |
| **Canonical problem ID** | `swap-two-numbers` |
| **Difficulty** | Easy |
| **Main topic** | Beginner On-Ramp |
| **Subtopic** | Variables, I/O and Operators |
| **Phase** | Phase 0.5: Programming Basics |
| **Classification status** | Mapped |
| **Classification source** | curriculum-json |
| **Language** | Python |
| **Verdict** | Accepted |

</details>

---
[AlgoMaster page](https://algomaster.io/learn/dsa/swap-two-numbers)
