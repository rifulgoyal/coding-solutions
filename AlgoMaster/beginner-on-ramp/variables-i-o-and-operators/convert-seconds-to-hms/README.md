<div align="center">

# Convert Seconds to Hours, Minutes, Seconds \| DSA

![Difficulty](https://img.shields.io/badge/Difficulty-Easy-2ea44f?style=flat-square) [![AlgoMaster](https://img.shields.io/badge/AlgoMaster-Problem%20page-2563eb?style=for-the-badge)](https://algomaster.io/learn/dsa/convert-seconds-to-hms) 

</div>

## 📝 Problem statement

Given a non-negative integer `totalSeconds`, convert it into hours, minutes, and seconds.

Return the result as an array `[hours, minutes, seconds]`, where `hours` is the number of whole hours, `minutes` is the number of whole minutes left over after the hours, and `seconds` is the number of seconds left over after the minutes.

### **Example 1:**

**Input:** totalSeconds = 3661

**Output:** [1,1,1]

### **Example 2:**

**Input:** totalSeconds = 86399

**Output:** [23,59,59]

### **Constraints:**

- `totalSeconds` is a non-negative integer.

## 💻 Accepted solution

**python**

```python
class Solution:
    def seconds_to_hms(self, totalSeconds: int) -> list[int]:
        
        h = totalSeconds//3600
        m = (totalSeconds % 3600) // 60
        s = ((totalSeconds % 3600) % 60)
        
        return [h,m,s]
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
| **Platform problem ID** | convert-seconds-to-hours-minutes-seconds |
| **Canonical problem ID** | convert-seconds-to-hms |
| **Difficulty** | Easy |
| **Main topic** | Beginner On-Ramp |
| **Subtopic** | Variables, I/O and Operators |
| **Phase** | Phase 0.5: Programming Basics |
| **Classification status** | Mapped |
| **Classification source** | curriculum-json |
| **AlgoMaster page** | https://algomaster.io/learn/dsa/convert-seconds-to-hms |
| **Language** | python |
| **Verdict** | Accepted |
| **Tests passed** | 7/7 |
| **Failed tests** | 0 |
| **Runtime** | 0.75 ms |
| **Memory** | 12.98 MB |
| **Last synced** | 2026-12-23 |

</details>

---
*Automatically synced by Code-push.*
