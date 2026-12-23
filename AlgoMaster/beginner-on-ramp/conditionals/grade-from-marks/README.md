<div align="center">

# Grade from Marks

![Difficulty](https://img.shields.io/badge/Difficulty-Easy-2ea44f?style=flat-square) [![AlgoMaster](https://img.shields.io/badge/AlgoMaster-Problem%20page-2563eb?style=for-the-badge)](https://algomaster.io/learn/dsa/grade-from-marks) 

</div>

## 📝 Problem statement

Given an integer `marks` between 0 and 100, return the corresponding letter grade.

The grade bands are:

- `90` to `100` returns `"A"`
- `80` to `89` returns `"B"`
- `70` to `79` returns `"C"`
- `60` to `69` returns `"D"`
- below `60` returns `"F"`

### **Example 1:**

**Input:** marks = 95

**Output:** "A"

### **Example 2:**

**Input:** marks = 72

**Output:** "C"

### **Constraints:**

- `0 <= marks <= 100`

## 💻 Accepted solution

**python**

```python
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
| **Platform problem ID** | grade-from-marks |
| **Canonical problem ID** | grade-from-marks |
| **Difficulty** | Easy |
| **Main topic** | Beginner On-Ramp |
| **Subtopic** | Conditionals |
| **Phase** | Phase 0.5: Programming Basics |
| **Classification status** | Mapped |
| **Classification source** | curriculum-json |
| **AlgoMaster page** | https://algomaster.io/learn/dsa/grade-from-marks |
| **Language** | python |
| **Verdict** | Accepted |
| **Tests passed** | 7/7 |
| **Failed tests** | 0 |
| **Runtime** | 0.16 ms |
| **Memory** | 12.84 MB |
| **Last synced** | 2026-12-23 |

</details>

---
*Automatically synced by Code-push.*
