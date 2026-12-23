<div align="center">

# Valid Triangle from Three Sides

![Difficulty](https://img.shields.io/badge/Difficulty-Easy-2ea44f?style=flat-square) [![AlgoMaster](https://img.shields.io/badge/AlgoMaster-Problem%20page-2563eb?style=for-the-badge)](https://algomaster.io/learn/dsa/valid-triangle-from-three-sides) 

</div>

## 📝 Problem statement

Given three positive numbers `a`, `b`, and `c` representing side lengths, determine whether they can form a valid triangle.

Return `true` if the three lengths form a triangle and `false` otherwise.

### **Example 1:**

**Input:** a = 3, b = 4, c = 5

**Output:** true

### **Example 2:**

**Input:** a = 1, b = 1, c = 2

**Output:** false

### **Constraints:**

- `a`, `b`, and `c` are positive numbers.

## 💻 Accepted solution

**python**

```python
class Solution:
    def isValidTriangle(self, a: float, b: float, c: float) -> bool:
        s = (a + b > c) + (b + c > a) + (c + a > b)
        if s == 3:
            return True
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
| **Platform problem ID** | valid-triangle-from-three-sides |
| **Canonical problem ID** | valid-triangle-from-three-sides |
| **Difficulty** | Easy |
| **Main topic** | Beginner On-Ramp |
| **Subtopic** | Conditionals |
| **Phase** | Phase 0.5: Programming Basics |
| **Classification status** | Mapped |
| **Classification source** | curriculum-json |
| **AlgoMaster page** | https://algomaster.io/learn/dsa/valid-triangle-from-three-sides |
| **Language** | python |
| **Verdict** | Accepted |
| **Tests passed** | 5/5 |
| **Failed tests** | 0 |
| **Runtime** | 0.17 ms |
| **Memory** | 12.72 MB |
| **Last synced** | 2026-12-23 |

</details>

---
*Automatically synced by Code-push.*
