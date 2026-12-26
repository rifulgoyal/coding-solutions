<div align="center">

# Multiplication Table of a Number

![Difficulty](https://img.shields.io/badge/Difficulty-Easy-2ea44f?style=flat-square) [![AlgoMaster](https://img.shields.io/badge/AlgoMaster-Problem%20page-2563eb?style=for-the-badge)](https://algomaster.io/learn/dsa/multiplication-table) 

</div>

## 📝 Problem statement

Given an integer `n`, return its multiplication table from `n × 1` to `n × 10` as an array of 10 integers.

The first element holds `n × 1`, the second holds `n × 2`, and so on through `n × 10` in the last position.

### **Example 1:**

**Input:** n = 5

**Output:** [5,10,15,20,25,30,35,40,45,50]

### **Example 2:**

**Input:** n = 7

**Output:** [7,14,21,28,35,42,49,56,63,70]

### **Constraints:**

- `-1000 <= n <= 1000`.
- `n` can be negative, zero, or positive.

## 💻 Accepted solution

**python**

```python
class Solution:
    def multiplicationTable(self, n: int) -> list[int]:
        res = [n*x for x in range(1,11)]
        return res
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
| **Platform problem ID** | multiplication-table-of-a-number |
| **Canonical problem ID** | multiplication-table |
| **Difficulty** | Easy |
| **Main topic** | Beginner On-Ramp |
| **Subtopic** | Loops |
| **Phase** | Phase 0.5: Programming Basics |
| **Classification status** | Mapped |
| **Classification source** | curriculum-json |
| **AlgoMaster page** | https://algomaster.io/learn/dsa/multiplication-table |
| **Language** | python |
| **Approach** | New Approach |
| **Verdict** | Accepted |
| **Tests passed** | 37/37 |
| **Failed tests** | 0 |
| **Runtime** | 0.83 ms |
| **Memory** | 12.85 MB |
| **Last synced** | 2026-12-26 |

</details>

---
*Automatically synced by Code-push.*
